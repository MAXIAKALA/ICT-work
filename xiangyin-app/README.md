# 乡音计划 · 方言学习应用原型

一个可直接打开的移动端优先互动原型，包含首页、粤语示例课程、方言图鉴、可打印宣传单。课程支持词卡学习、理解选择题、经验值、连续学习记录、智能复习和 AI 跟读核对；学习记录保存在本机 `localStorage`。

Android 安装版源码及 APK 见相邻的 `xiangyin-android/` 项目和 `xiangyin-android-debug.apk`。

## 运行

直接打开 `index.html` 即可。若要安装为 PWA，请在本目录启动本地 HTTP 服务：

```bash
python3 -m http.server 8000
```

然后访问 `http://localhost:8000`。在「项目宣传单」中点击“打印 / 保存宣传单”可生成 A4 PDF。

## 产品定位

**目标用户：** 想学家乡话的年轻人、异地生活者，以及希望了解地方文化的初学者。

**核心闭环：** 情境词卡 → 跟读转写核对 → 理解小测 → 智能安排复习 → 经验值 / 连续学习。正式版可增加经验证的口语评估、相似音纠错和城市文化内容。

**当前原型范围：** 三节独立编写的粤语示例课程；设备存在粤语系统语音时可试读。答错会记录次数并在当天标记待复习，完成练习后安排 1、2、4、8、14 天的复习间隔，答错时重新从 1 天开始。跟读按钮调用手机或浏览器提供的语音识别服务，展示识别文字并与词卡对照；服务可用性、粤语识别质量和是否联网取决于设备。当前没有音频素材、云端账户、AI 发音评分或真实方言数据库。四川话、上海话仅作为待建设课程展示。

## AI 功能路线图

| 阶段 | 用户体验 | 实现与前提 |
| --- | --- | --- |
| 已实现 | 跟读一句，查看识别文字与词卡是否一致 | 调用设备语音识别；结果仅用于文字核对，不当作发音分数 |
| 已实现 | 根据错题和复习时间推荐下一句 | 本机间隔复习规则；无需上传学习记录 |
| 下一阶段 | 在买菜、问路等情境中与 AI 方言角色对话 | ModelArts 部署适合方言的对话模型，课程内容由母语者审核 |
| 下一阶段 | 针对听力薄弱词句生成个性化练习 | SIS 转写、RDS 学习记录与经过验证的推荐模型；服务端调用，不把密钥放入手机 |
| 研究阶段 | 指出声调、声母或韵母问题并给出跟读建议 | 需要已授权的方言语料、人工标注和逐方言评测；单纯 ASR 置信度不足以评分 |

## 华为云落地架构

| 功能 | 华为云产品 | 接入方式 |
| --- | --- | --- |
| 用户录音转写 | 语音交互服务 SIS 一句话识别或实时识别 | 由服务端代理调用；按产品支持的方言与区域启用 |
| 授权音频和课程媒体 | 对象存储 OBS | 私有桶、短时签名 URL、来源与授权元数据 |
| 词条、课程、进度 | RDS for PostgreSQL | `dialect`、`entry`、`recording`、`lesson`、`progress` 等表 |
| 方言识别及个性化口语模型 | ModelArts 新版在线推理 | 在取得适合的授权数据后训练和部署；逐方言验证效果 |

建议的正式服务端接口：`GET /api/dialects`、`GET /api/lessons/:id`、`POST /api/pronunciation/evaluate`、`POST /api/progress`。发音评估返回转写文本、参考文本、字词对齐、置信度和反馈依据。**识别转写不等于发音质量评分**，评分需要另行验证模型与母语者标注。

## 数据策略与限制

KeSpeech 的论文描述其覆盖普通话和八种官话次方言、约 1,542 小时语音。其许可要求**非商业使用、禁止演绎、禁止向第三方分发**。因此本原型没有打包、转换或展示任何 KeSpeech 原始音频/转写，课程示例也不是从中提取。若项目用于公开发布或商业化，应先取得数据所有方明确许可，或改用可公开发布且允许目标用途的语料。

资料库应为每条词条保留：方言与具体地区、音频说话人授权、采集时间、转写与罗马字方案、普通话释义、例句、审核人、版本和可撤回状态。不要把“八种官话次方言”表述为“全国方言全覆盖”。

## 来源

- [KeSpeech 论文](https://datasets-benchmarks-proceedings.neurips.cc/paper_files/paper/2021/file/0336dcbab05b9d5ad24f4333c7658a0e-Paper-round2.pdf)
- [KeSpeech 数据许可](https://github.com/tzyll/KeSpeech/blob/main/dataset_license.md)
- [华为云 SIS 功能介绍](https://support.huaweicloud.com/productdesc-sis/sis_01_0017.html)
- [华为云 OBS 产品介绍](https://support.huaweicloud.com/intl/zh-cn/productdesc-obs/zh-cn_topic_0045829060.html)
- [华为云 RDS for PostgreSQL 产品介绍](https://support.huaweicloud.com/productdesc-rds-pg/zh-cn_topic_dashboard.html)
- [华为云 ModelArts 新版在线推理](https://support.huaweicloud.com/intl/zh-cn/helppanel-modelarts/ma_help_012.html)
