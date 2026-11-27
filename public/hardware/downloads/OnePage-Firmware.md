# OnePage 单词机固件 · 开发说明

> 状态：**v0.2.0 已烧录实机，WiFi / 登录 / 取词 / 显示 / 按键全链路验证通过**（2026-11-27）。
> 按用户要求 v0.2.0 起不放音：
> 音频下载/解码/I2S 链路整体移除（`src/audio.rs` 与 nanoaudio 依赖已删除），
> 单页只显示 **单词 + 收藏例句字幕**。实机验证仍在进行；设备此前运行出厂
> CrossPoint v1.63.47。
> 硬件：OnePage Reader，ESP32-C61HR8（RISC-V 160 MHz，16 MB Flash，8 MB 内嵌 PSRAM，
> SSD1677 800×480 电子墨水屏，SD 卡，8 键）。规格由连接实机经 USB 读取并核对开源板级定义。
> 源码工程：`D:/Workbuddy/note4/OnePage/`（Rust / esp-hal，target `riscv32imac-unknown-none-elf`）。

## 1. 功能规格（v0.2.0 纯显示版）

| 项目 | 行为 |
| --- | --- |
| 显示 | **竖屏 480×800**（90° 旋转映射到面板原生 800×480）；单页只显示 **单词 + 收藏例句字幕**（例句区扩大到 5 行）；顶部进度 `N/总数`，底部电量 |
| 发音 | **无**（用户指定不放音；GPIO12/13/14 保持空闲，日后可复用外接 I2S DAC） |
| 左键 | 上一个单词 |
| 右键 | 下一个单词 |
| 中间键（CONFIRM） | 整屏重刷（清除局部刷新残影；原「重播」随音频一起移除） |
| 电源键短按 | 进入休眠（保留 RAM 的 light sleep，按键唤醒） |
| 电源键长按 | 关机（切断电源锁存） |
| 音量键 | 保持原行为，固件不接管 |
| 静默换词 | 5 分钟无操作自动换下一个词 |
| 设置 | 自动升级开关、检查新版本、下载、安装进度、自动安装 |

## 2. 网络与账号

```
BASE   = http://123.207.197.43/Lab/EnglishRepeat
WiFi   = SSID "U1" / 密码 12312312
登录   = POST  /api/auth/login            {"user":"lubroky","pass":"12312312"}
词库   = GET   /api/dict/favs/export?embed=0&t=<token>
音频   = GET   <export 里的相对 URL>
清单   = GET   http://123.207.197.43/hardware/downloads/onepage-firmware.json
镜像   = GET   http://123.207.197.43/hardware/downloads/onepage-word-player.bin
```

说明：`lubroky@gmail.com` 实测被服务端拒绝（`账号或密码错误`），用户名 `lubroky` 可正常换取 token，
故固件采用 `lubroky`。登录实现带候选回退，便于以后换成邮箱而不改代码。

## 3. 词库数据现状（2026-11-27 实测）

`favs/export?embed=0` 返回 73 个词，每个词含字段：
`word, definition, sentence, uk_phonetic, us_phonetic, uk_audio, us_audio,
sentence_audio, note_phonetic, note_trans, start, end`。

| 字段 | 有值 / 73 | 说明 |
| --- | --- | --- |
| `word` | 73 | 英文单词 |
| `definition` | 63 | 中文解释 |
| `uk_audio` | 65 | 英式发音 MP3 URL |
| `us_audio` | 63 | 美式发音 MP3 URL |
| `sentence` | 0 | 收藏例句（服务端暂空） |
| `uk_phonetic` / `us_phonetic` | 0 | 音标（服务端暂空） |
| `sentence_audio` | 0 | 例句发音 URL（服务端暂空） |

固件按字段渲染：**有数据即显示/播放，为空显示占位符并跳过对应音频**。
服务端补齐音标与例句后，无需改固件即可自动生效。

## 4. 硬件约束（重要）

- 官方板级 profile 明确声明 **`NO_AUDIO` / `NO_MIC`**：这块板**没有板载解码器、功放与喇叭**。
  v0.1.0 曾内置三段发音链路（下载/MP3 解码/I2S 输出，需外接 DAC）；**v0.2.0 按用户要求
  整体移除音频**，固件为纯显示模式，GPIO12/13/14 保持空闲，日后可复用外接 I2S DAC。
- 屏幕是 **SSD1677 800×480 4 级灰度**，与 NOTE4 的 SSD2683 400×300 单色屏不同，驱动独立实现。
  v0.2.0 按用户要求改为**竖屏显示**：480×800 逻辑坐标，经 90° 旋转映射到面板原生 800×480。
- 正面 4 键是 **GPIO4 上的 ADC 电阻梯形**（跷板式三段导航 + 两端独立键），不是独立 GPIO；
  侧键 UP=GPIO6 / DOWN=GPIO9 / POWER=GPIO2 为低电平有效 GPIO。

## 4.1 正面按键 ADC 校准（实机实测，2026-11-27）

硬件布局参考官方开源项目：<https://oshwhub.com/movecall/project_ucjwpaya>。
正面按键全部接到 GPIO4（ADC1）的电阻梯形网络，按下不同键分压出不同电压：

| 按键 | 实测电压 | 固件窗口 |
| --- | --- | --- |
| 最右 CONFIRM | 0 mV | ≤ 300 mV |
| 跷板右半 RIGHT | 1583 mV | 1400–1700 mV |
| 跷板左半 LEFT | 1878 mV | 1750–2000 mV |
| 最左 BACK | 2537 mV | 2400–2610 mV |
| **空闲（无按键）** | **2635 mV** | （以上窗口之外 → None） |

要点：
- ADC 启用 `AdcCalCurve`（芯片 eFuse 官方校准曲线），否则 C61 的 ADC 非线性会让
  读数对不上阈值；校准后空闲值被压到约 2635 mV，与 BACK 只差约 100 mV。
- **BACK 窗口上界必须低于空闲电压**（2610 < 2635），否则空闲会被误判为「返回键被按住」，
  固件卡在等待松开的循环里，所有按键看似无反应——这是调试过程中定位到的关键 bug。
- 采样方式：8 次取平均；调试期电压变化 >25 LSB 时打印 `ADCTRK raw=… mv=…` 轨迹。

## 5. 分区与 OTA

设备出厂分区表已经是标准双 OTA 布局：

| Label | Offset | Size |
| --- | --- | --- |
| nvs | 0x9000 | 0x5000 |
| otadata | 0xe000 | 0x2000 |
| app0 | 0x10000 | 0x640000 |
| app1 | 0x650000 | 0x640000 |
| spiffs | 0xc90000 | 0x360000 |
| coredump | 0xff0000 | 0x10000 |

升级流程：读取 `onepage-firmware.json` → 比较 `version` → 按 16 KiB 分块 Range 下载 `.bin`
（边下边算 SHA-256、写入**非活动分区** app0/app1 交替）→ 全部下完后与清单 `sha256` 比对
→ 更新 otadata 指向新分区 → 显示安装完成 → 自动重启。
设置里的「自动升级」开关打开时，开机自动执行整条链路。

## 6. 构建与镜像生成

```bash
export PATH="/d/Workbuddy/note4/tools/toolchain/w64full/w64devkit/bin:$HOME/.cargo/bin:$PATH"
cd D:/Workbuddy/note4/OnePage
cargo +esp build --release
# 产物 target/riscv32imac-unknown-none-elf/release/onepage-word-player (ELF, 2.3 MB 含调试信息)
python -m esptool --chip esp32c61 elf2image \
  --flash-mode dio --flash-freq 80m --flash-size 16MB \
  --output onepage-word-player.bin \
  target/riscv32imac-unknown-none-elf/release/onepage-word-player
python -m esptool --chip esp32c61 image-info onepage-word-player.bin
```

`cargo +esp build --release` 实测 `EXIT=0`。链接阶段 esp-wifi-sys 预编译 `libphy.a` 的
`.eh_frame` 会触发 `rust-lld: relocation refers to a symbol in a discarded section: .L0`；
该段 `SHF_ALLOC=0`（不加载），且 `panic=abort` 不需要 unwind 信息，故在 `.cargo/config.toml`
使用 `-C link-arg=--noinhibit-exec` 将错误降级为 warning。已核对 ELF 的 6 个 `PT_LOAD` 段
（DRAM / IROM / `.dram2_uninit`），生成的镜像由 `image-info` 验证通过：

```
Image size: 775264 bytes      Chip ID: 20 (ESP32-C61)
Entry point: 0x4201ce46       Flash: 16MB / DIO / 80m
Segments: 5                   Checksum: valid, Validation hash: valid
App version: 0.2.0            Project: onepage-word-player
```

内存布局（C61 内部 SRAM 仅 ~243 KB，已用满）：主堆 56 KB + 静态数据占满 `RAM`
（0x40800000–0x4083EA70），另在 `.dram2_uninit`（2nd stage bootloader 释放的
64 KB 段）放 48 KB 帧缓冲 + 16 KB 回收区堆。esp-radio Station 模式需 47–57 KB 堆
（官方文档实测值），首次烧录时 32 KB 堆导致 `WifiController::new: OutOfMemory`，
按上述拆分后解决。WiFi 连接守护每 5 秒重连并打印失败原因；
热点不在时 30 秒超时显示 `No Network`。

烧录（只写 app 分区，**不要覆盖 bootloader / 分区表 / otadata**）：

```bash
python -m esptool --chip esp32c61 --port COM4 --baud 921600 \
  write-flash 0x10000 onepage-word-player.bin
```

> 设备当前运行 CrossPoint v1.63.47。烧录本固件会替换 app0 的应用；
> 保留 app1 作为回退分区，可通过 otadata 切回。首次刷入必须手动烧录——
> 出厂的 CrossPoint 不读取本站的 OTA 清单，只有本固件运行后才能使用自动升级。

## 7. 发布镜像（v0.2.0 纯显示版）

| 项目 | 值 |
| --- | --- |
| 文件 | `downloads/onepage-word-player.bin` |
| 大小 | `775264` 字节 |
| SHA-256 | `c3123af6f60aa8f28e0ba407110362aeba19ddcdb44b3dfca19bd58850041748` |
| 清单 | `downloads/onepage-firmware.json`（`available: true`） |
| 线上地址 | `http://123.207.197.43/hardware/downloads/` |

固件 OTA 流程按清单里的 `size` 用 HTTP Range 分块下载整个 `.bin`，边下边算 SHA-256，
下载完成后与清单的 `sha256` 比对，一致才激活新分区并自动重启。因此**每次重新生成镜像，
必须同步更新清单的 `size` / `sha256`**，否则校验失败（清单 sha256 全 0 时固件会跳过校验）。

后续发布新版本：递增 `Cargo.toml` 与清单的 `version` → 重新编译生成镜像 →
更新清单的 `size` / `sha256` / `updated` → 上线。设备检查到版本不同即自动走
「检查新版本 → 下载 → 安装进度 → 自动安装 → 重启」。清单 `version` 与固件自报版本一致时
设备提示「已是最新」，这是防止重复自我刷写的正常行为。

## 8. 文件清单

| 文件 | 说明 |
| --- | --- |
| `src/main.rs` | 主流程：上电、WiFi、登录、取词、显示、按键、播放、设置、OTA |
| `src/board.rs` | 板级引脚常量（来自 OnePage 官方 profile） |
| `src/epd.rs` | SSD1677 800×480 驱动 |
| `src/graphics.rs` | 单页卡片 / 设置页 / 升级进度页绘制 |
| `src/font.rs` | 16×16 中英点阵字库 |
| `src/net.rs` | HTTP 客户端 + JSON 提取 + OTA 下载 |
| `src/keys.rs` | ADC 梯形按键（AdcCalCurve 校准）+ 侧键 + 电源长短按 |
| `src/ota.rs` | 版本检查 / 下载 / 写分区 / 进度 / 自动安装 |
| `README.md` | 工程说明 |
