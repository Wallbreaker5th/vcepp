import type { Producer, SongData } from "./types";

function producerToString(producer: Producer): string {
  if (producer.link === undefined) {
    return producer.name;
  } else {
    if (producer.name == producer.link || producer.link == "") {
      return `[[${producer.name}]]`;
    } else {
      return `[[${producer.link}|${producer.name}]]`;
    }
  }
}

function engineToString(engine: string): string {
  if (engine === "ACE") return "[[ACE_Studio|ACE]]";
  return `[[${engine}]]`;
}

function engineToCategory(engine: string): string {
  if (engine === "ACE") return "[[使用ACE_Studio的歌曲]]";
  return `[[分类:使用${engine}的歌曲]]`;
}

function achievementTemplate(engine: string, plays: number): string {
  const engineStr =
    engine.replace(" ", "_") + (engine == "VOCALOID" ? "中文" : "");
  const achievementStr =
    plays >= 10000000
      ? "神话" // 真能有神话曲没有条目的？
      : plays >= 1000000
      ? "传说"
      : plays >= 100000
      ? "殿堂"
      : "";
  const suffix =
    plays >= 1000000 ? `|${Math.floor(plays / 1000000) * 100}` : "";
  return `{{${engineStr}${achievementStr}曲题头${suffix}}}`;
}

function achievementLink(engine: string, plays: number): string {
  const engineStr =
    engine.replace(" ", "_") + (engine == "VOCALOID" ? "中文" : "");
  const achievementStr =
    plays >= 10000000
      ? "神话" // 真能有神话曲没有条目的？
      : plays >= 1000000
      ? "传说"
      : plays >= 100000
      ? "殿堂"
      : "";
  return `[[${engineStr}${achievementStr}曲|${achievementStr}曲]]`;
}
function achievementsLink(songData: SongData): string {
  const engines = allEngines(songData);
  const plays = songData.plays;
  if (plays >= 100000) {
    if (engines.length > 1) {
      return (
        (plays >= 10000000
          ? "神话" // 真能有神话曲没有条目的？
          : plays >= 1000000
          ? "传说"
          : plays >= 100000
          ? "殿堂"
          : "") + "曲，"
      );
    }
    return achievementLink(engines[0], plays) + "，";
  }
  return "";
}

function allSingers(songData: SongData): string[] {
  const list = songData.vocals.map((singer) => singer.name);
  return Array.from(new Set(list));
}

function allEngines(songData: SongData): string[] {
  const list = songData.vocals.map((singer) => singer.engine);
  return Array.from(new Set(list.filter((engine) => engine !== "human")));
}

function joinWithYu(arr: string[]): string {
  if (arr.length === 0) return "";
  if (arr.length === 1) return arr[0];
  return arr.slice(0, -1).join("、") + "与" + arr.slice(-1);
}

function generateAchievements(songData: SongData): string {
  return songData.plays >= 100000
    ? allEngines(songData)
        .map((engine) => achievementTemplate(engine, songData.plays))
        .join("\n") + "\n"
    : "";
}

function generateIntro(songData: SongData): string {
  return `{{Cquote|<poem>
</poem>}}
{{VOCALOID_Songbox
|image    = ${songData.title}.jpg
|图片信息 = ${songData.imageInfo}
|颜色     = ;{{{{文字描边|#E7DDE1}}}}#文字颜色;border-color:#FFF;
|演唱     = ${allSingers(songData)
    .map((i) => `[[${i}]]`)
    .join("、")}
|歌曲名称 = ${songData.title}
|UP主     = ${producerToString(songData.uploader)}
|bb_id    = ${songData.platformIds.bilibili}${
    songData.platformIds.niconico
      ? `\n|nnd_id  = ${songData.platformIds.niconico}`
      : ""
  }${
    songData.platformIds.acfun
      ? `\n|ac_id   = ${songData.platformIds.acfun}`
      : ""
  }${
    songData.platformIds.youtube
      ? `\n|yt_id   = ${songData.platformIds.youtube}`
      : ""
  }${
    songData.platformIds.neteaseMusic
      ? `\n|wyy_id  = ${songData.platformIds.neteaseMusic}`
      : ""
  }
|投稿时间 = ${songData.uploadDate}${
    songData.album ? `\n|其他资料 = ，收录于专辑《${songData.album}》` : ""
  }
|再生     = {{bilibiliCount|id=${songData.platformIds.bilibili}}}
}}

== 简介 ==
《'''${songData.title}'''》是[[${songData.uploader.name}]]于${
    songData.uploadDate
  }投稿至[[bilibili]]的${allEngines(songData).map(engineToString).join("&")}中文${
    songData.original ? "翻唱" : "原创"
  }歌曲，由${joinWithYu(allSingers(songData))}演唱${
    songData.series ? `，为[[${songData.series}]]系列第□作` : ""
  }${
    songData.album ? `，为专辑《[[${songData.album}]]》的收录曲` : ""
  }。${achievementsLink(songData)}截至现在已有{{bilibiliCount|id=${
    songData.platformIds.bilibili
  }}}次观看，{{bilibiliCount|id=${
    songData.platformIds.bilibili
  }|type=4}}人收藏。

${
  songData.original
    ? `原曲是${songData.original.artist}演唱的《${songData.original.title}》\n\n`
    : ""
}${
  songData.humanVersion
    ? `另有${songData.humanVersion.singer}演唱的人声本家。\n\n`
    : ""
}`;
}

function generateQuotes(_songData: SongData): string {
  return `== STAFF的话 ==
{{Cquote|<poem>【STAFF1的话1】
----【STAFF1的话2】</poem>|【职能】[[【STAFF1名】]]发表于【出处】}}【STAFF无条目时名称加粗】

`;
}

function generateLinks(songData: SongData): string {
  let result = `== 歌曲 ==\n`;
  if (songData.original) {
    result += `;原曲
{{BilibiliVideo|id=BV}}
;翻唱
{{BilibiliVideo|id=${songData.platformIds.bilibili}}}\n\n`
  } else if (songData.humanVersion) {
   result += `;VC本家
{{BilibiliVideo|id=${songData.platformIds.bilibili}}}
;人声本家
{{BilibiliVideo|id=${songData.humanVersion.bilibili}}}\n\n`;
  } else {
    result += `{{BilibiliVideo|id=${songData.platformIds.bilibili}}}\n\n`;
  }
  return result;
}

function generateSeries(songData: SongData): string {
  if (!songData.series) {
    return "";
  }
  return `== 同系列其他作品 ==
{{虚拟歌手系列作品/${songData.series}|【参数】}}

`;
}

function generateSongboxIntroduction(songData: SongData): string {
  // Generate the mapping from producer list to list of staff job
  const producerToJobs = new Map<string, string[]>();
  
  // Convert staff mapping to producer-to-jobs mapping
  for (const [jobName, producers] of Object.entries(songData.staff)) {
    // Create a key from the producer list (sorted by name for consistency)
    const producerKey = producers
      .map(p => producerToString(p))
      .sort()
      .join('＆');
    
    if (producerToJobs.has(producerKey)) {
      producerToJobs.get(producerKey)!.push(jobName);
    } else {
      producerToJobs.set(producerKey, [jobName]);
    }
  }
  
  // Find the author (作词) for the author parameter
  const authorProducers = songData.staff['作词'] || [];
  const authorStr = authorProducers.map(p => producerToString(p)).join('、');
  
  // Generate the songbox introduction
  let result = `{{VOCALOID Songbox Introduction
|ldc=yes
|author=${authorStr}
|lbgcolor=black
|ltcolor=white
|rbdcolor=black`;

  // Add each producer group and their jobs
  for (const [producerKey, jobs] of producerToJobs) {
    const jobsStr = jobs.join('<br />');
    const producersStr = producerKey.split('＆').join('<br />');
    result += `\n|${jobsStr}=${producersStr}`;
  }
  
  // Add singers
  const singersStr = allSingers(songData).map(s => `[[${s}]]`).join('<br />');
  result += `\n|歌唱=${singersStr}`;
  
  result += '\n}}';
  
  return result;
}

function generateLyrics(songData: SongData): string {
  return `== 歌词 ==
${generateSongboxIntroduction(songData)}
${songData.lyrics}


`;
}

function generateFamilyTemplates(songData: SongData): string {
  const order = [
    "策划",
    "作曲",
    "编曲",
    "作词",
    "调校",
  ];

  // 按顺序收集 producers，保持出现顺序
  const producers: string[] = [];
  for (const job of order) {
    const list = songData.staff[job];
    if (!list) continue;
    for (const p of list) {
      if (p.link !== undefined) {
        producers.push(p.link ? p.link : p.name);
      }
    }
  }

  // 去重
  const uniqueProducers = Array.from(new Set(producers));
  if (uniqueProducers.length === 0) return "";

  const partProducers = uniqueProducers.map(p => `{{${p}|collapsed|nocate=1}}\n`).join('');

  const year = songData.uploadDate.slice(0, 4);
  const partSingers = allSingers(songData).map(s => `{{${s}/${year}|collapsed}}\n`).join('');

  return partProducers + `<!-- 社团或企划模板 -->\n` + partSingers + `<!-- 歌曲成就模板 -->\n` + (songData.humanVersion ? `<!-- 人声本家演唱者模板 -->\n` : "");
}

function generateCategories(songData: SongData): string {
  return allEngines(songData).map(engineToCategory).join("\n") + "\n" + allSingers(songData).map(s => `[[分类:${s}歌曲]]`).join("\n") + "\n";
}

function generateFootnotes(_songData: SongData): string {
  return `== 注释和外部链接 ==
<references/>
`;
}

export default function generateCode(songData: SongData): string {
  return generateAchievements(songData) + generateIntro(songData) + generateQuotes(songData) + generateLinks(songData) + generateSeries(songData) + generateLyrics(songData) + generateFamilyTemplates(songData) + generateCategories(songData) + generateFootnotes(songData);
}
