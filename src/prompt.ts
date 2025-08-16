import { jobs, producerList, artistList, singerList } from "./constants";

export function getPrompt(info: any) {
  const info_str = `<info>
  <bilibili-id>${info.bvid}</bilibili-id>
  <title>${info.title}</title>
  <desc>${info.desc}</desc>
  <uploader>${info.owner.name}</uploader>
  <co-uploader>
    ${
      info.staff
        ? info.staff
            .map(
              (member: any) =>
                `<member><title>${member.title}</title><name>${member.name}</name></member>`
            )
            .join("\n    ")
        : ""
    }
  </co-uploader>
</info>`;
  const jobs_str = `<jobs>
  ${jobs
    .map(
      (job: any) =>
        `<job><name>${job.name}</name><abbrs>${job.abbrs.join(
          ", "
        )}</abbrs></job>`
    )
    .join("\n  ")}
</jobs>`;
  const producerList_str = `<producers>
  ${producerList
    .map(
      (producer: any) =>
        `<producer><name>${producer.name}</name><alias>${producer.alias}</alias></producer>`
    )
    .join("\n  ")}
</producers>`;

  const artistList_str = `<artists>
  ${artistList
    .map(
      (artist: any) =>
        `<artist><name>${artist.name}</name><alias>${artist.alias}</alias></artist>`
    )
    .join("\n  ")}
</artists>`;
  const singerList_str = `<singers>
  ${singerList
    .map(
      (singer: any) =>
        `<singer><name>${singer.name}</name><alias>${singer.alias.join(
          ", "
        )}</alias><engines>${singer.engines.join(", ")}</engines></singer>`
    )
    .join("\n  ")}
</singers>`;

  return `你的任务是，根据 <info> </info> 中给出的视频简介等信息，将其整理为 JSON 格式。

\`\`\`json
{
  "title": "歌曲的标题",
  "vocals": [
    {
      "name": "歌手的名字",
      "engine": "实际使用的歌手引擎"
    },
  ],
  "uploader": "上传者的 P 主名称",
  "staff": [
    {
      "job": "职位名称",
      "names": ["完成该职位的 P 主名称"]
    }
  ],
  "platformIds": {
    "bilibili": "即 bilibili id",
    "niconico": "可选，若简介提到，则填写 niconico id（smXXXXXX）",
    "acfun": "可选，若简介提到，则填写 acfun id（acXXXXXX）",
    "youtube": "可选，若简介提到，则填写 youtube id（v= 后面的文字）",
    "neteaseMusic": "可选，若简介提到，则填写 neteaseMusic id（id= 后面的文字）"
  }
  "original": { // 可选；如果这是一首翻唱曲，则填写此项；原创曲则不填写
    "title": "原曲标题，若简介中未提到则留空",
    "artist": "原曲作者/歌手，若简介中未提到则留空，多个则写X、Y与Z"
  },
  "album": "可选，若简介或标题提到，则填写收录专辑名称",
  "series": "可选，若简介或标题提到，则填写所属系列曲名称，不带“系列”二字",
  "humanVersion": { // 可选，如果简介提到有“人声本家”（即真人演唱的另一个版本）则填写
    "singer": "人声本家歌手名称，多个则用X、Y与Z",
    "bilibili": "bilibili id"
  }
}
\`\`\`

视频标题可能比歌曲标题多出符号、空格、歌词引用等内容，请根据实际情况提取歌曲标题。·

以下是一些常见的歌手、P 主名称及其别名（请严格按照别名匹配）。在回复中请使用 <name> </name> 内的名称。

歌手名称及每个歌手可能的实际使用的引擎。一个歌手可能有多个引擎都参与同一首歌，此时列举成多个元素：
${singerList_str}

特别的，如果提到“南北组”演唱，一般指洛天依和乐正绫合唱（但只提到“南北组”不一定代表两人都演唱了）。简介或标题中提到的引擎信息可能使用别名：
- Synthesizer V 可能会写作 SV、Synth V
- VOCALOID 可能会写作 V、V3、V4、V5
- X Studio 可能会写作 XS
- “AI”一般代指 ACE

如果有真人演唱，引擎字段使用 "human"。

下面是主要负责音频部分创作的 P 主及其别名。实际创作歌曲的 P 主不一定在这个列表中。
${producerList_str}

下面是主要负责绘画创作的 P 主及其别名。实际绘制曲绘的 P 主不一定在这个列表中。
${artistList_str}

下面是歌曲可能涉及的职位名称及其简称，不一定每首歌都涉及所有职位，但必须有作词、作曲、编曲、调教、混音。如果没有提到这五项职位，则默认是视频上传者（UP 主）完成的。同理，你需要使用 <name> </name> 内的名称。
${jobs_str}

---

下面是你要总结的歌曲的信息：
${info_str}

请先思考，为每个字段输出一个二级标题（如 \`## 确定 title\`），在其下方输出对该字段的分析过程。在最后，把 JSON 包围在 \`\`\`json ... \`\`\` 内输出出来。
`;
}
