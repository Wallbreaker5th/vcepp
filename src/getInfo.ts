import { getPrompt } from "./prompt";
import { producerList } from "./constants";
import type { SongData, Producer, Singer, StaffList, PlatformIds, Original, HumanVersion } from "./types";
import { ElMessage } from 'element-plus';
import OpenAI from 'openai';

// 读取本地存储的 LLM 配置
function loadLLMConfig() {
  try {
    const raw = localStorage.getItem('llm_config_v1');
    if (!raw) return null;
    const obj = JSON.parse(raw);
    if (!obj.base || !obj.key || !obj.model) return null;
    return {
      base: obj.base as string,
      key: obj.key as string,
      model: obj.model as string,
      temperature: typeof obj.temperature === 'number' ? obj.temperature : 0.3
    };
  } catch (e) {
    return null;
  }
}

// 根据名字在 producerList 中查找制作人信息
function findProducer(name: string): Producer {
  const found = producerList.find(p => p.name === name);
  if (found) {
    return {
      name: found.name,
      link: found.link
    };
  }
  return {
    name,
    link: undefined
  };
}

// 从 LLM 解析的 staff 数据中提取图片信息
function extractImageInfo(staff: StaffList): string {
  // 优先取封面 by [封面 staff]
  if (staff["封面"] && staff["封面"].length > 0) {
    const coverArtist = staff["封面"][0].name;
    return `封面 by ${coverArtist}`;
  }
  
  // 其次是曲绘 by [曲绘 staff]
  if (staff["曲绘"] && staff["曲绘"].length > 0) {
    const illustArtist = staff["曲绘"][0].name;
    return `曲绘 by ${illustArtist}`;
  }
  
  // 最后是封面 by [PV staff]
  if (staff["PV"] && staff["PV"].length > 0) {
    const pvArtist = staff["PV"][0].name;
    return `封面 by ${pvArtist}`;
  }
  
  return "视频封面";
}

// 从时间戳转换为年月日格式
function formatUploadDate(timestamp: number): string {
  const date = new Date(timestamp * 1000);
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${year}年${month}月${day}日`;
}

// 解析 LLM 输出和 API 数据，生成 SongData
function parseSongData(llmOutput: string, apiData: any): SongData {
  try {
    // 提取 JSON 内容，增加鲁棒性处理
    let jsonContent = llmOutput.trim();
    
    // 尝试提取 ```json ... ``` 格式的内容
    const jsonBlockMatch = jsonContent.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (jsonBlockMatch) {
      jsonContent = jsonBlockMatch[1].trim();
    }
    
    // 如果内容被其他格式包围，尝试提取
    const codeBlockMatch = jsonContent.match(/^```[\s\S]*?```$/);
    if (codeBlockMatch) {
      // 移除外层的 ``` 标记
      jsonContent = jsonContent.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '').trim();
    }
    
    // 处理可能的前后空白字符和换行
    jsonContent = jsonContent.trim();
    
    // 如果内容以非 { 或 [ 开头，尝试找到第一个 { 或 [
    if (jsonContent && !jsonContent.startsWith('{') && !jsonContent.startsWith('[')) {
      const jsonStart = Math.min(
        jsonContent.indexOf('{') >= 0 ? jsonContent.indexOf('{') : Infinity,
        jsonContent.indexOf('[') >= 0 ? jsonContent.indexOf('[') : Infinity
      );
      if (jsonStart < Infinity) {
        jsonContent = jsonContent.substring(jsonStart);
      }
    }
    
    // 如果内容以非 } 或 ] 结尾，尝试找到最后一个 } 或 ]
    if (jsonContent && !jsonContent.endsWith('}') && !jsonContent.endsWith(']')) {
      const jsonEnd = Math.max(
        jsonContent.lastIndexOf('}'),
        jsonContent.lastIndexOf(']')
      );
      if (jsonEnd >= 0) {
        jsonContent = jsonContent.substring(0, jsonEnd + 1);
      }
    }
    
    // 检查是否有有效的 JSON 内容
    if (!jsonContent || (!jsonContent.startsWith('{') && !jsonContent.startsWith('['))) {
      throw new Error("未找到有效的 JSON 内容");
    }
    
    // 尝试解析 LLM 输出为 JSON
    const llmData = JSON.parse(jsonContent);
    
    // 基本信息
    const title = llmData.title || apiData.title || "";
    if (!title) {
      throw new Error("歌曲标题缺失");
    }
    
    // 演唱者信息
    const vocals: Singer[] = llmData.vocals || [];
    if (!vocals.length) {
      throw new Error("演唱者信息缺失");
    }
    
    // UP主信息
    const uploaderName = apiData.owner?.name || "";
    if (!uploaderName) {
      throw new Error("UP主信息缺失");
    }
    const uploader = findProducer(uploaderName);
    
    // 制作人员列表
    const staff: StaffList = {};
    const staffList = llmData.staff || {}; // [ {job: ..., names: ...} ]
    const staffListRecord: Record<string, string[]> = {};

    for (const item of staffList) {
      const { job, names } = item;
      if (job && Array.isArray(names)) {
        staffListRecord[job] = names;
      }
    }

    // 必需的制作职位
    const requiredRoles = ["作词", "作曲", "编曲", "调教", "混音"];
    for (const role of requiredRoles) {
      if (staffListRecord[role] && Array.isArray(staffListRecord[role])) {
        staff[role] = staffListRecord[role].map((name: string) => findProducer(name));
      } else {
        // 如果缺失，指向 uploader
        staff[role] = [uploader];
      }
    }
    
    // 其他制作职位
    for (const [role, names] of Object.entries(staffListRecord)) {
      if (!requiredRoles.includes(role) && Array.isArray(names)) {
        staff[role] = names.map((name: string) => findProducer(name));
      }
    }
    
    // 图片信息 - 使用 LLM 解析的 staff 数据
    const imageInfo = extractImageInfo(staff);
    
    // 上传日期
    const uploadDate = formatUploadDate(apiData.pubdate);
    
    // 平台 ID
    const platformIds: PlatformIds = {
      bilibili: apiData.bvid || apiData.aid?.toString() || ""
    };
    if (!platformIds.bilibili) {
      throw new Error("B站视频ID缺失");
    }
    
    // 可选字段
    const album = llmData.album;
    const series = llmData.series;
    const lyrics = llmData.lyrics || ""; // 暂时留空
    const original: Original | undefined = llmData.original;
    const humanVersion: HumanVersion | undefined = llmData.humanVersion;

    const imageUrl = apiData.pic.replace("http://", "https://");
    const desc = apiData.desc;
    const plays = typeof apiData.stat?.view === 'number' ? apiData.stat.view : 0;
    
    return {
      title,
      desc,
      vocals,
      uploader,
      staff,
      imageInfo,
      imageUrl,
      uploadDate,
      platformIds,
      album,
      series,
      lyrics,
      original,
      humanVersion,
      plays
    };
    
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error("LLM 返回的数据格式错误，无法解析为 JSON，建议重试");
    }
    throw error;
  }
}

export async function getInfo(id: string): Promise<SongData> {
  try {
    let url: string;
    
    // 处理 av/bv 号
    const avMatch = id.match(/av(\d+)/i);
    if (avMatch) {
      // av 号
      const aid = avMatch[1];
      url = `/api/x/web-interface/view?aid=${aid}`;
    } else {
      // bv 号或其他情况，直接使用 bvid 参数
      url = `/api/x/web-interface/view?bvid=${id}`;
    }

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.code !== 0) {
      throw new Error(`API error: ${data.message || '获取视频信息失败'}`);
    }

    const info = data.data;
    console.log('获取到的视频信息:', info);
    
    // 确保必要的字段存在
    if (!info) {
      throw new Error('视频信息为空');
    }

    // 构造 prompt
    const prompt = getPrompt(info);
    console.log('生成的 prompt:', prompt);

    // 加载 LLM 配置
    const llm = loadLLMConfig();
    if (!llm) {
      throw new Error('LLM 配置缺失，请先在页面顶部配置 API 信息');
    }

    // 初始化 OpenAI 兼容客户端
    const client = new OpenAI({
      apiKey: llm.key,
      baseURL: llm.base.replace(/\/$/, '') + '/v1',
      dangerouslyAllowBrowser: true
    });

    // 发送请求
    const completion = await client.chat.completions.create({
      model: llm.model,
      temperature: llm.temperature,
      messages: [
        { role: 'system', content: '你是一个擅长结构化信息抽取与分析的助手。' },
        { role: 'user', content: prompt }
      ]
    });

    const text = completion.choices?.[0]?.message?.content?.trim();
    if (!text) {
      throw new Error('模型未返回内容');
    }

    console.log('LLM 返回的内容:', text);
    
    // 解析 LLM 输出和 API 数据，生成 SongData
    const songData = parseSongData(text, info);
    return songData;

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    console.error('获取视频信息时出错:', errorMessage);
    
    // 使用 Element Plus 弹出错误信息
    ElMessage({
      type: 'error',
      message: `获取视频信息失败: ${errorMessage}`,
      duration: 5000
    });
    
  throw error; // 重新抛出错误，让调用者知道发生了错误
  }
}
