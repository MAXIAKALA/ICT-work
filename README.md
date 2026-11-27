# 乡音计划 · 方言学习应用

Android 方言学习互动原型，包含三节原创粤语示例课程、理解小测、学习记录、智能复习、设备语音转写核对和可打印的项目宣传单。

## 下载与安装

[下载 Android APK](releases/xiangyin-android-debug.apk)。最低支持 Android 7.0（API 24）。这是 **v0.1.0 调试签名体验包**，不是应用商店发布包；手机安装时可能需要允许文件管理器安装未知应用。

## 工程目录

- [xiangyin-android/](xiangyin-android/)：Android Studio / Gradle 工程，内含离线页面资源。
- [xiangyin-app/](xiangyin-app/)：可单独运行的网页原型和可打印宣传单。
- [releases/](releases/)：当前可安装 APK。

使用 JDK 17 和 Android SDK 36，在 `xiangyin-android/` 中运行 `./gradlew assembleDebug`，生成文件位于 `app/build/outputs/apk/debug/app-debug.apk`。页面源码在 `xiangyin-app/`；修改后需同步到 Android 工程的 `app/src/main/assets/` 再构建。

## 当前功能与边界

- 智能复习依据本机答题记录调整练习间隔。
- 跟读按钮调用手机可用的语音识别服务，显示转写文字并与词卡对照。识别服务可能需要联网；转写结果不等于发音质量评分。
- APK 的课程和复习安排可离线使用。当前尚未接入华为云 SIS、OBS、RDS 或 ModelArts；这些是正式版架构规划。
- 未打包 KeSpeech 原始语音或转写。KeSpeech 的许可限制商业使用、演绎和向第三方分发，正式使用前应单独核对授权。

详细架构、数据策略和后续 AI 功能见 [网页原型说明](xiangyin-app/README.md)。
