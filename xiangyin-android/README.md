# 乡音计划 Android 应用

这是「乡音计划」原型的 Android 安装版源码，最低支持 Android 7.0（API 24）。应用将课程和页面打包在 APK 中；课程、答题和复习安排可离线使用，跟读语音识别由手机提供的服务决定，可能需要联网。学习进度保存在本机 WebView 存储中。

## 安装

将交付的 `xiangyin-android-debug.apk` 复制到安卓手机，点击文件安装。若系统提示，请为当前文件管理器允许“安装未知应用”。这是用于体验的调试签名 APK，并非应用商店发布包。

## 手机功能

- 底部导航适配窄屏；系统返回键先关闭课程，再返回首页。
- 粤语示例词卡、理解题、经验值、学习天数与智能复习可离线使用。复习间隔根据答题结果调整。
- 「AI 跟读核对」通过 Android 系统语音识别活动转写用户主动说出的一句话，显示识别文字与词卡是否一致；并非发音质量评分。手机需安装兼容的语音识别服务，识别服务可能联网处理音频。应用本身不保存录音。
- 「设备试读」只在手机装有**离线粤语 TTS 音色**时播放，否则给出提示；不会用普通话冒充粤语。
- 宣传单的“打印 / 保存”按钮调起 Android 系统打印界面，可选择“另存为 PDF”。

## 开发与构建

用 Android Studio 打开本目录，或配置 JDK 17 和 Android SDK 36 后执行：

```bash
./gradlew assembleDebug
```

生成的 APK 位于 `app/build/outputs/apk/debug/`。网页源文件位于相邻的 `xiangyin-app/` 目录；修改网页后，需将 `index.html`、`styles.css`、`app.js`、图标与 `manifest.webmanifest` 复制到 `app/src/main/assets/` 再重新构建。

## 当前边界

该 APK 尚未连接华为云 SIS、OBS、RDS 或 ModelArts，也没有使用 KeSpeech 原始数据。现有语音识别由手机服务提供。正式版若采用华为云 SIS，应通过服务端代理调用并核对目标方言支持情况；发音评分还需要授权语料、独立模型和母语者验证。详见 Web 原型 [README](../xiangyin-app/README.md)。
