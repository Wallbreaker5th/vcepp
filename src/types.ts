export interface Producer {
  name: string;
  link?: string;
}

export type StaffList = Record<string, Producer[]>;

export interface Singer {
  name: string;
  engine: string;
}

export interface PlatformIds {
  bilibili: string; // BV号或AV号
  niconico?: string; // smXXXXXXX
  acfun?: string; // acXXXXXXX
  youtube?: string; // v=后文段文字
  neteaseMusic?: string; // id=后文段文字
}

export interface Original {
  title: string; // 原曲标题
  artist: string; // 原曲作者/歌手
}

export interface HumanVersion {
  singer: string; // 人声本家歌手
  bilibili: string; // B站链接
}

export interface SongData {
  title: string; // 歌曲标题
  desc: string; // 视频简介
  vocals: Singer[]; // 演唱歌手软件角色名称列表
  uploader: Producer; // UP主名称 / 歌曲发布者
  staff: StaffList; // 制作人员列表
  imageInfo: string; // 图片信息，如 "曲绘 by XXX" 或 "视频封面 (AI绘图)"
  imageUrl: string; // 封面图片链接
  uploadDate: string; // 投稿年月日，如 "XXXX年X月X日"
  platformIds: PlatformIds; // 视频平台ID
  album?: string; // 收录专辑名称
  series?: string; // 系列名称
  lyrics: string; // 歌词内容
  original?: Original; // 原曲信息
  humanVersion?: HumanVersion; // 人声本家信息
  plays: number; // 播放数
}
