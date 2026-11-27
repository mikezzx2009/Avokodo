# NOTE4 固件开发资料总览（firmwareDOC）

> 整理日期：2026-11-27　|　工程根目录：`D:/Workbuddy/note4`　|　当前固件：**v0.2.24**（已烧录 COM3 实机验证）
>
> 本文把散落在 `README-*.md`、源码文件头注释、`.cargo/config.toml`、`site/firmware.json`、
> `tools/` 脚本、`tools/toolchain/boot-*.log` 与 `.workbuddy/memory/2026-11-26.md` 中的
> 固件开发资料汇总成一份可独立阅读的手册。凡与源码/日志冲突之处，以**源码常量与实机日志**为准，
> 陈旧描述已在文中标注。

---

## 目录

1. [资料来源清单](#1-资料来源清单)
2. [硬件平台](#2-硬件平台)
3. [软件架构与源码地图](#3-软件架构与源码地图)
4. [编译工具链与环境](#4-编译工具链与环境)
5. [镜像生成与烧录](#5-镜像生成与烧录)
6. [服务端接口与数据格式](#6-服务端接口与数据格式)
7. [功能规格与交互流程](#7-功能规格与交互流程)
8. [关键坑与修复记录](#8-关键坑与修复记录)
9. [版本演进时间线](#9-版本演进时间线)
10. [交付物与文件清单](#10-交付物与文件清单)
11. [网站 / 模拟器 / OTA 生态](#11-网站--模拟器--ota-生态)
12. [待确认事项与已知不一致](#12-待确认事项与已知不一致)
13. [附录：命令速查与日志关键字](#13-附录命令速查与日志关键字)

---

## 1. 资料来源清单

| 资料 | 路径 | 内容 |
| --- | --- | --- |
| 学习播放器说明 | `README-audio-player.md` | 功能、接口映射、配置项、v0.2.6 上机崩溃记录（**版本信息已过时**） |
| 收藏词轮播说明 | `README-word-favs.md` | 旧 v0.1.0 固件、`/api/dict/favs?t=` 接口失效记录 |
| 工作记录 | `.workbuddy/memory/2026-11-26.md` | v0.2.6→v0.2.24 全部根因分析、交互规格、环境参数 |
| 源码头注释 | `src/*.rs` 文件开头 `//!` | 每个模块的硬件背景与已知坑（**最权威**） |
| 构建配置 | `Cargo.toml`、`.cargo/config.toml`、`rust-toolchain.toml` | 依赖、目标、链接器、rustflags、栈检查开关 |
| 链接包装脚本 | `tools/lld-*.cmd`、`tools/*_wrapper.py`、`tools/lld_xtensa.py` | 裸机 / 宿主两条链接链路 |
| 实机日志 | `tools/toolchain/boot-v0.2.8.log` … `boot-v0.2.24-final.log`（22 份） | 每次改版的启动输出、崩溃现场、PCM 统计 |
| 抓日志脚本 | `tools/toolchain/capture_boot.py` | DTR/RTS 复位 + 串口录制 |
| 官网升级清单 | `site/firmware.json`、`site/make_firmware_json.py` | 8 条固件元数据、SHA256（**仍指向官方 v0.2.6，未同步本次修复**） |
| 升级中心客户端 | `simulator-tauri/src-tauri/src/upgrade.rs` | `MANIFEST_URL`、清单解析、下载缓存 |
| 参考固件 | `clock-1s/src/main.rs` | GPIO17 锁存、GPIO42 供电轨、EPD/RTC 初始化顺序的原始依据 |
| 诊断补丁备份 | `tools/patches/esp-radio-1.0.0-beta.1-timer_compat.NOTE4-diag.rs` | 已废弃的本地注册表 hack（**仅存档，未启用**） |

---

## 2. 硬件平台

### 2.1 主控与外设

| 项目 | 值 |
| --- | --- |
| 主控 | ESP32-S3 **N16R8**（16 MB Flash / 8 MB PSRAM），Chip ID 9 |
| 烧录 / 日志口 | USB-Serial/JTAG，Windows 上为 `COM3`；MAC `84:c7:bb:4c:0b:f4` |
| 显示屏 | 4.2" 黑白电子纸，**400×300**，控制器 **SSD2683**，1bpp 帧缓冲 15,000 B |
| 音频 | **ES8311** 编解码器（I²C `0x18`）+ 板载功放 + 喇叭 |
| 实时时钟 | **PCF8563**（I²C `0x51`），SDA=`GPIO47`，SCL=`GPIO48`，100 kHz |
| 音频参数 | I²S 16 kHz / 16-bit / 立体声槽（单声道复制到 L/R）；MCLK 4.096 MHz |
| 供电 | 单节锂电，电压检测为推断的 ADC1 分压（见 §7.4） |

> 实机 bootloader 打印 `SPI Flash Size : 2MB`，这是 IDF bootloader 的默认显示值；
> 生成镜像时显式指定 `--flash-size 16MB`，实际按 N16R8 使用。

### 2.2 引脚映射（来自 `src/main.rs`、`src/audio.rs`、`clock-1s` 参考固件）

| GPIO | 用途 | 备注 |
| --- | --- | --- |
| `GPIO17` | 电池供电锁存（battery latch） | 上电置高 + `set_pad_hold(true)`；关机时先解除 pad hold 再拉低 |
| `GPIO42` | **I²C / 音频上拉供电轨** | 名字叫「音频供电」，实际 ES8311/PCF8563 都靠它；必须在整个 `main` 生命周期保持高 + pad hold |
| `GPIO3` | 状态 LED（低电平点亮） | pad hold |
| `GPIO47` / `GPIO48` | I²C SDA / SCL | ES8311 `0x18` + PCF8563 `0x51` 共用 |
| `GPIO14` / `GPIO15` / `GPIO38` / `GPIO45` | I²S MCLK / BCLK / WS / DOUT | |
| `GPIO46` | 功放使能 PA | 播放前置高、播完拉低，各留 10 ms 稳定延时 |
| `GPIO12` / `GPIO13` | EPD SPI SCK / MOSI | SPI3，20 MHz，Mode 0 |
| `GPIO11` / `GPIO10` / `GPIO9` / `GPIO8` / `GPIO6` | EPD CS / DC / RESET / BUSY / PANEL PWR | 外部面板供电轨**只能开一次** |
| `GPIO0` | 正面圆键 OK | 低电平有效，内部上拉 |
| `GPIO39` / `GPIO18` | 侧键 UP / DOWN | 低电平有效，内部上拉 |
| `GPIO1/2/4/5/7` | 电池电压自探测（ADC1） | 高阻输入，扫描用；ADC2 与 Wi-Fi 冲突故不用 |

ESP32-S3 ADC1 通道对应：`GPIO1=CH0, GPIO2=CH1, GPIO3=CH2, GPIO4=CH3, GPIO5=CH4,
GPIO6=CH5, GPIO7=CH6, GPIO8=CH7, GPIO9=CH8, GPIO10=CH9`。

### 2.3 Flash 分区（`tools/toolchain/part-table.bin` 实测解析）

| Label | Type | SubType | Offset | Length |
| --- | --- | --- | --- | --- |
| `factory` | `0x00` (app) | `0x10` (OTA app) | `0x10000` | `0x100000`（1 MiB） |

- Bootloader + 分区表占前 `0x10000`（64 KiB），**合包镜像 = 64 KiB 前缀 + app 镜像**，烧到 `0x0`。
- app 镜像（0xE9 头）单独烧到 `0x10000`。v0.2.24 app = 765,568 B < 1 MiB。
- 串口未识别进入下载模式：按住正面 BOOT → 短按侧面 RESET → 松开 BOOT。

---

## 3. 软件架构与源码地图

### 3.1 总体约束

- Rust `no_std` + `no_main`，`#[esp_rtos::main] async fn main()`，panic = `abort`，LTO fat，`opt-level = "s"`。
- 入口在 RTOS **任务栈**中运行，栈很小；`mk_static!` 宏用 `static_cell::StaticCell` 把大对象
  （`StackResources`、`TcpClientState`）写入静态区满足 `'static`。
- 所有大缓冲（framebuffer、HTTP body、音频、单词表、MP3 解码器、PCM、DMA 组包）一律 `static mut`，
  **绝不放在任务栈**。
- 堆：`esp_alloc::heap_allocator!(#[esp_hal::ram(reclaimed)] size: 64*1024)` + 普通 `48*1024`。
  `.dram2_uninit` 溢出是调堆时最常见的失败模式。
- 主栈实测 **53,804 B**（v0.2.24）；曾降到 42,300 B 即触发 `Detected a write to the stack guard`。
- 两个栈指针范围检查必须关闭（`.cargo/config.toml` 的 `[env]`），否则 `#[esp_rtos::main]` 任务栈
  会被误判越界而 panic。

### 3.2 模块清单（`src/`，共 ~2,310 行）

| 文件 | 行数 | 职责 |
| --- | --- | --- |
| `main.rs` | 621 | 上电锁存、外设初始化、Wi-Fi/登录/导出、播放状态机、按键、电池采样、自动换词、panic handler |
| `audio.rs` | 267 | ES8311 初始化、I²S TX DMA、`nanoaudio-mp3` 解码与 PCM 播放 |
| `net.rs` | 228 | `reqwless` HTTP 客户端、登录/导出/下载、手工 JSON 提取与 `Word` 解析 |
| `graphics.rs` | 367 | 1bpp 绘图、`draw_study_card` / `draw_word_card` / `draw_message`、电池图标 |
| `font.rs` | 407 | 从账号真实词库生成的 16×16 点阵字库（约 372 字形） |
| `epd.rs` | 190 | SSD2683 驱动，OTP 1bpp 全刷路径（刷新时 1bpp→原生 2bpp 逐像素转换） |
| `battery.rs` | 135 | ADC 原始值→电压→锂电 OCV 曲线→百分比、通道打分与固定通道 |
| `rtc.rs` | 95 | PCF8563 读时（BCD 转换、VL 标志校验），失败由调用方回退 `default_time()` |

### 3.3 依赖（`Cargo.toml`）

| crate | 版本 | 用途 |
| --- | --- | --- |
| `esp-hal` | 1.2.2 (`esp32s3`, `unstable`) | 外设驱动 |
| `esp-bootloader-esp-idf` | 0.6.0 | `esp_app_desc!()` |
| `esp-println` | 0.18.0 (`jtag-serial`) | 串口日志 |
| `esp-radio` | 1.0.0-beta.1 (`wifi`) | Wi-Fi（预编译 blob） |
| `esp-rtos` | 0.4.0 (`embassy`, `esp-radio`) | 调度器 |
| `esp-alloc` | 0.11.0 | 堆分配器 |
| `embassy-executor` / `embassy-time` / `embassy-net` | 0.10 / 0.5 / 0.9.1 | 异步执行、定时、TCP/DHCP/DNS |
| `static_cell` / `heapless` | 2 / 0.9 | 静态单元格、无堆容器 |
| `reqwless` | 0.14.0 | HTTP 客户端 |
| `nanoaudio-mp3` / `nanoaudio-core` | 0.1.1 | MP3 软解码（no_std、零分配） |
| `es8311` | 0.1.1 | 编解码器寄存器配置 |
| `embedded-hal` / `libm` | 1.0 / 0.2 | trait / 数学 |

### 3.4 静态缓冲与容量（v0.2.24 实际值）

| 缓冲 | 容量 | 位置 | 说明 |
| --- | --- | --- | --- |
| `FRAME` | `FRAME_BYTES` = 15,000 B | static | 1bpp 全屏，初值 `0xFF` = 全白 |
| `BODY` | `BODY_CAP` = **64 KiB** | static | 导出 JSON 直接读进这里 |
| `AUDIO_BUF` | `AUDIO_CAP` = **24 KiB** | static | 单段 MP3 直接读进这里（实测 124 段最大 17,240 B） |
| `TOKEN` | 64 B | static | |
| `WORDS` | **128** 条 | static | `Word<'static>` 每条 8 个切片；词库实测已到 71 词且持续增长 |
| `PCM` | `1152*2` i16 | static（`audio.rs`） | 解码输出 |
| `DECODER` | `Mp3Decoder<i16>` ≈ 23 KiB | static（`audio.rs`） | `with_minimum_input()` 是 `const fn`，编译期构造 |
| `DMA_BYTES` / `STAGE` | `1024*4` B / `1024` i16 | static（`audio.rs`） | 立体声组包与攒批 |
| `rx`（登录） | `LOGIN_RX_CAP` = **1024 B** | **栈上**（仅 login 内） | 实测响应头 267 B + 体 77 B ≈ 344 B，1024 有余量 |

> **零拷贝 HTTP**：`reqwless` 的 `Response::read` 把头读进传入缓冲，`body()` 把已读到的响应体
> 移到缓冲开头，`read_to_end()` 返回的就是 `buf[..len]`。因此 `fetch_export` / `download`
> 直接把目标缓冲作为 `rx_buf` 传给 `req.send()`，不再维护独立 scratch。

---

## 4. 编译工具链与环境

### 4.1 版本

| 组件 | 版本 / 路径 |
| --- | --- |
| Xtensa Rust | `rustc 1.97.0-nightly (1.97.0.0)`，手动装在 `C:/Users/lubro/.rustup/toolchains/esp`，toolchain 名 `esp` |
| `rust-toolchain.toml` | `channel = "esp"` |
| rustup stable | 1.100.0（仅用于宿主侧 / 工具安装） |
| `esptool` | **v5.7.0**（`python -m esptool`） |
| MinGW GCC | `w64devkit` 16.2.0，解压于 `tools/toolchain/w64full/w64devkit` |
| Cargo 镜像 | `rsproxy-sparse`；注册表源码在 `C:/Users/lubro/.cargo/registry/src/rsproxy.cn-*/` |
| Python 辅助 | `pyserial`（抓日志）、`pyelftools`（读 ELF 栈符号）、`requests`/`urllib`（服务端探测） |

### 4.2 两条链接链路（**不可混用**）

```
固件（xtensa-esp32s3-none-elf）
  .cargo/config.toml linker = tools/lld-xtensa.cmd
    → tools/lld_xtensa.py
      → C:/Users/lubro/.rustup/toolchains/esp/.../rust-lld.exe -flavor gnu
      （剥掉 -Wl, 前缀、丢弃 -nodefaultlibs）

宿主 build script / proc-macro（x86_64-pc-windows-msvc）
  .cargo/config.toml linker = tools/lld-host.cmd
    → tools/gcc_link_wrapper.py → MinGW gcc + MinGW 导入库 + tools/msvc_shim.o
      （翻译 /OUT: /DLL /LIBPATH:；展开 UTF-16LE 的 @response 文件）
```

其它 `tools/`：`lld_link_wrapper.py`（历史备用）、`msvc_shim.s/.o`（补齐 `__chkstk`/`WinMain`/`_fltused` 等 MSVC CRT 符号）。

### 4.3 `.cargo/config.toml` 要点

```toml
[build]
target = "xtensa-esp32s3-none-elf"

[target.xtensa-esp32s3-none-elf]
runner  = "espflash flash --monitor --baud 460800"
linker  = "D:/Workbuddy/note4/tools/lld-xtensa.cmd"
rustflags = ["-C", "link-arg=-Tlinkall.x"]

[target.x86_64-pc-windows-msvc]
linker = "D:/Workbuddy/note4/tools/lld-host.cmd"

[unstable]
build-std = ["core", "alloc"]

[env]
ESP_RTOS_CONFIG_STACK_POINTER_RANGE_CHECK = "false"
ESP_HAL_CONFIG_INIT_STACK_PTR_RANGE_CHECK = "false"
```

- 早期工程路径 `D:/Doubao/Note4` 与 `Administrator` 用户目录已全部改为当前路径。
- `--allow-multiple-definition` **已移除**（这是 NVS 崩溃的错误解法，见 §8.1）。

### 4.4 构建命令

```bash
cd "D:/Workbuddy/note4"
export PATH="/d/Workbuddy/note4/tools/toolchain/w64full/w64devkit/bin:/c/Users/lubro/.cargo/bin:$PATH"
cargo +esp build --release
```

编译产物：`target/xtensa-esp32s3-none-elf/release/note4-word-clock`（ELF）。
链接时 `-z noexecstack` 警告无害。版本号由 `Cargo.toml` 的 `version` 通过
`env!("CARGO_PKG_VERSION")` 打印在启动首行。

### 4.5 栈余量检查（每次改静态缓冲后必做）

```bash
python - <<'PY'
from elftools.elf.elffile import ELFFile
with open("target/xtensa-esp32s3-none-elf/release/note4-word-clock","rb") as f:
    for s in ELFFile(f).iter_sections():
        if s.name in (".stack", ".dram2_uninit"):
            print(s.name, s["sh_size"])
PY
```

也可读 `_stack_start` / `_stack_end` 符号估算主栈；经验阈值：**低于 ~45,000 B 就有栈保护风险**。
崩溃 PC 可用 `pyelftools` 查符号定位到具体函数（历史命中 `wifi_nvs_set`、
`esp_rtos_timer_delete`、`os_adapter::free`、`nanomp3_core::Decoder::new`）。

---

## 5. 镜像生成与烧录

### 5.1 生成 app 镜像

```bash
python -m esptool --chip esp32s3 elf2image --flash-size 16MB \
  -o "site/downloads/note4-word-v0.2.24.bin" \
  "target/xtensa-esp32s3-none-elf/release/note4-word-clock"
```

镜像头 `0xE9`；esptool v5 的 `write_flash`/`--verify`/`list-ports`/`chip_id` 均为旧语法，
用 `write-flash`、`chip-id`，且**不需要** `--verify`（写入后自动打印 `Hash of data verified.`）。

### 5.2 生成合包镜像（full / 烧 `0x0`）

```python
prefix = open("site/downloads/note4-word-v0.2.22-merged.bin","rb").read(0x10000)  # bootloader + 分区表
app    = open("site/downloads/note4-word-v0.2.24.bin","rb").read()
open("site/downloads/note4-word-v0.2.24-merged.bin","wb").write(prefix + app)
```

**64 KiB 前缀取自官方 v0.2.6 合包**，与官方 bootloader / 分区表保持一致；每次只需替换 app 段。

### 5.3 烧录

```bash
python -m esptool --chip esp32s3 --port COM3 chip-id                 # 先确认设备在线
python -m esptool --chip esp32s3 --port COM3 -b 460800 \
  write-flash 0x10000 "site/downloads/note4-word-v0.2.24.bin"        # app
# 或整包：write-flash 0x0 "site/downloads/note4-word-v0.2.24-merged.bin"
```

COM3 被占用会报 `PermissionError(13)`；抓日志/烧录不要并行。

### 5.4 抓启动日志

```bash
python tools/toolchain/capture_boot.py COM3 tools/toolchain/boot-v0.2.24-final.log 45 115200
```

脚本用 DTR/RTS 脉冲把芯片复位进正常运行模式，再按秒数录制串口输出。
`tools/toolchain/` 下保留了 v0.2.8 → v0.2.24 共 22 份日志，可按版本对照崩溃/修复前后差异。

### 5.5 v0.2.24 最终实机日志（关键行）

```
I (24) boot: ESP-IDF v6.1-829-g9a97f6c54ec 2nd stage bootloader
boot:  0 factory  OTA app  00 10 00010000 00100000
NOTE4 audio player v0.2.24 start
NOTE4 audio: scheduler started / I2C ready
BAT probe: GPIO5 raw=2737 spread=79 ~2071mV (x2=4142mV)
BAT: chosen GPIO5 -> 4142mV -> 95% (channel fixed)
I2C probe: ACK at 0x18  /  ACK at 0x51  /  2 devices
NOTE4 audio: EPD power on / ES8311/I2S ready / WiFi up
NOTE4 audio: login ok (48 bytes)
NOTE4 audio: fetch ok (34822 bytes)
export parsed: 71 words
NOTE4 audio: play 2340 bytes → decoded 17856 samples / 18 blocks ... consumed 2340/2340 → play done
NOTE4 audio: play 2052 bytes → decoded 15552 samples / 16 blocks ... consumed 2052/2052 → play done
```

无 `PANIC`、无 `Guru Meditation`、无栈保护。

---

## 6. 服务端接口与数据格式

### 6.1 连接参数（`src/net.rs` / `src/main.rs` 硬编码）

| 项 | 值 |
| --- | --- |
| `BASE` | `http://123.207.197.43/Lab/EnglishRepeat`（**HTTP 明文，无 TLS**） |
| `HOST` | `123.207.197.43`（写死 IP，避免 DNS 依赖） |
| 账号 / 密码 | `lubroky` / `12312312` |
| Wi-Fi | SSID `U1`，WPA2 密码 `12312312` |
| 官网清单 | `http://123.207.197.43/note4/firmware.json` |

### 6.2 接口表

| 用途 | 方法 / 路径 | 实现 |
| --- | --- | --- |
| 登录取 token | `POST /api/auth/login`，body `{"user":"...","pass":"..."}` | `Api::login` |
| 聚合导出（文本 + 音频 URL） | `GET /api/dict/favs/export?embed=0&t=<token>` | `Api::fetch_export` |
| 英/美发音 MP3 | `GET` + `words[].uk_audio` / `us_audio`，实际路径形如 `/api/dict/asset?id=…&p=…mp3&t=…` | `Api::download` |
| 例句发音 MP3 | `GET` + `words[].sentence_audio`，路径 `/api/dict/favclip/<clip>?t=…` | `Api::download` |
| JSON 提取 | `words[].word/definition/sentence/*_audio/*_phonetic` | `parse_export` |

所有请求带 `Connection: close`（每次断开，避免连接复用状态问题）。

### 6.3 ⚠️ 旧接口失效（`README-word-favs.md` 记录）

| 请求 | 现状 |
| --- | --- |
| `/api/dict/favs?t=<token>` | `{"error":"token invalid"}` —— 旧 v0.1.0 固件失效原因 |
| `/api/dict/favs` + `Authorization: Bearer <token>` | 正常，但只有单词、无释义 |
| `/api/dict/favs/export?embed=0&t=<token>` | 正常，当前固件采用 |

`embed=0` 表示不内嵌 base64 音频（否则数百 KB 远超 SRAM）。

### 6.4 响应体与 MP3

- 导出 JSON **持续增长**：32,070 B(64 词) → 33,514 B(67 词) → 34,822 B(**71 词**)。
  这正是旧 `RX_CAP=32 KiB` scratch 溢出的根因（§8.7）。当前 `BODY_CAP=64 KiB` 留足余量。
- 音频资产实测 124 段，最大 **17,240 B**，故 `AUDIO_CAP=24 KiB`。
- MP3 格式：**MPEG2 Layer3 / 40 kbps / 16 kHz / mono**，帧长 180 B，28 帧 ≈ 1.008 s，
  典型片段 2,052 / 2,340 B。
- `parse_export` 是「够用就好」的手工扫描（找 `"words"` → 花括号配对 → 逐 key 取原始切片），
  **不是完整 JSON parser**：不处理嵌套与复杂转义；所有字段都是借用 `BODY` 的零拷贝切片，
  因此 `Word<'a>` 的生命周期绑定在 BODY 上。缺字段填空切片。
- 服务端数据现状（旧记录）：部分词缺英/美发音，例句与音标字段曾全部为空 →
  卡片显示 `(no example)`、跳过例句播放；这不是固件缺陷。

---

## 7. 功能规格与交互流程

### 7.1 启动顺序（`main.rs`，顺序不可随意调整）

1. `esp_hal::init` → 打印版本 → 建堆（64K reclaimed + 48K normal）
2. `esp_rtos::start(TIMG0.timer0, FROM_CPU_INTR0)` —— **必须在碰 Wi-Fi 前启动调度器**
3. `GPIO17` 电源锁存置高 + pad hold；`GPIO3` LED；`GPIO42` 供电轨置高 + pad hold（+20 ms）
4. I²C（100 kHz，GPIO47/48）→ ADC1 五通道自探测 → I²C 地址扫描 → 按键输入
5. EPD SPI + `power_on()`（**只调一次**）→ `Audio::new()`（ES8311 init / unmute / I²S）→ RTC
   （放在 codec 之后，避免共享 I²C 抢占）
6. Wi-Fi controller → `embassy_net` stack → spawn `connection` / `net_task` → 等待 DHCP（30 s 超时）
7. login（20 s 超时）→ `fetch_export`（20 s 超时）→ `parse_export` → 进入主循环

失败分支统一用 `show_error()` 全刷一张错误卡，然后 `Timer::after(3600s)` 原地挂起，不重启。

### 7.2 播放流程

```
从第一个词开始
  PLAY UK  → 2 s 间隔 → PLAY US → 2 s 间隔 → PLAY SENT
  → 停在等待卡「UP/DN WORD OK REPLAY」
```

- 每段播放前全刷一次 EPD 状态卡；`audio.play()` 接受 `abort` 闭包，每 1 ms 解码轮次轮询按键。
- 音频 URL 为空则跳过该阶段；下载失败只打印日志、不中断整轮。

### 7.3 按键与关机

| 按键 | GPIO | 行为 |
| --- | --- | --- |
| UP | 39 | 上一个词（到头回绕到 `count-1`） |
| DOWN | 18 | 下一个词 |
| 圆键 OK 短按 | 0 | 重播当前词 |
| 圆键 OK **长按 2 s** | 0 | 关机：`battery_latch.set_pad_hold(false)` → `set_low()` → 自旋；重新开机由硬件电源键完成 |

- 播放 / 2 s 间隔期间任意键**立即中断**当前片段。
- 切词后先等按键松开（20 ms 轮询）再进入下一轮；每轮结束 LED 闪 50 ms。

### 7.4 电池百分比（`battery.rs` + `graphics.rs`）

- 工程**没有原理图、没有电量计芯片记录**，因此采用**上机自探测**：启动时对 ADC1
  `GPIO1/2/4/5/7` 各采 8 次，打印 `raw / spread / ~mV / x2 mV`，并扫描常见 I²C 地址
  `0x0B,0x18,0x34,0x36,0x51,0x55,0x62,0x6B,0x75` 找可能的独立电量计。
- 实机结论：GPIO1/2/4/7 在两次启动间从 ~1980 跳到饱和 4095（悬空/固定轨），
  只有 **GPIO5** 稳定在 ~2700 raw（≈2.07 V，×2≈4.14 V）→ 判定为真实电池分压。
- 打分：`|Vbat − 3850 mV| × 4 + 极差`，越接近锂电标称越优先（不是「越稳定越好」）；
  启动时**选定并固定通道**，刷新时只复用该通道，避免数字跳动。
- 换算：11 dB 满量程 3100 mV、12-bit raw 线性近似，`DIVIDER = 2`（1:1 分压假设），
  经 11 点 OCV 曲线（3.30 V=0% … 4.20 V=100%）插值。**未用 eFuse 校准，是电压估算而非库仑计**。
- 无有效通道 → 显示 `BAT --%` + 空电池轮廓，**绝不编造百分比**。
- 拿到原理图后改 `PREFERRED_CHANNEL`（索引 0=GPIO1 … 4=GPIO7）与 `DIVIDER` 即可校准。

### 7.5 5 分钟静默自动换词

- `AUTO_ADVANCE_MS = 5 * 60 * 1000`，只在**等待卡**上计时（20 ms 轮询按键）。
- 超时：`shown = (shown+1) % count`、`auto_silent = true`，下一轮只画一张
  `AUTO / SILENT` 卡片，**不下载、不播放**任何音频。
- 任意手动按键 → `auto_silent = false`，恢复正常发音模式。
- 已用 20 s 临时版本实机验证（`boot-auto20s.log`）：连续 4 次 `auto word N (silent)`，
  期间**零** `download`/`play` 日志；验证后已恢复 5 分钟并重新烧录。

### 7.6 UI（`draw_study_card`）

400×300 1bpp（`true`=黑点，`0xFF`=全白，MSB 在前）。布局：
大号单词（按文本宽度自动 3/2/1 倍缩放）→ 中文释义 → 英文例句字幕 → 分隔线 →
底栏：左侧 RTC 时钟，右侧电池图标 + `NN%`；右上角进度 `idx/total`；顶栏播放阶段。
另保留 `draw_word_card`（旧轮播版）与 `draw_message`（错误/连接提示）。

---

## 8. 关键坑与修复记录

> 这一节是本工程最值钱的部分，全部来自实机日志与源码注释，按类别归档。

### 8.1 Wi-Fi blob 的 NVS 符号冲突（官方 v0.2.6 崩溃）

- 现象：刷官方 `note4-audio-player-merged.bin`（v0.2.6）后停在
  `NOTE4 audio: wifi controller new...` 触发 `StoreProhibited`（`EXCVADDR=0`），PC 定位 `wifi_nvs_set`。
- **错误做法**：应用层定义 `g_misc_nvs` / `wifi_nvs_*` 强符号桩 + 链接加 `--allow-multiple-definition`。
  曾导致 `wifi new: Other`、`esp_rtos_timer_delete`、`os_adapter::free` 的 `LoadProhibited`。
- **正解**：删掉所有 app NVS 桩、移除 `--allow-multiple-definition`，
  `rustflags` 只留 `-C link-arg=-Tlinkall.x`，由 `esp-radio` 官方
  `ld/esp32s3_provides.x` 的 `PROVIDE(g_misc_nvs…)` / `misc_nvs_*` 处理。

### 8.2 堆与 DRAM 压力

- `.dram2_uninit` overflow：堆给到 `80K reclaimed + 48K normal` 即溢出；
  稳定值为 **64K reclaimed + 48K normal**。
- `BODY_CAP` 从 64K → 40K 曾用于救急；v0.2.24 因零拷贝改造重新放大到 64 KiB 仍安全
  （响应直接落在 BODY，不再叠加独立 scratch）。

### 8.3 MP3 解码器撑爆主栈

- 现象：`Detected a write to the stack guard`，PC = `nanomp3_core::Decoder::new + 0x3a`。
- 根因：`Mp3Decoder` 约 23 KiB，`MaybeUninit::write(Mp3Decoder::with_minimum_input(1500))`
  按值传参，在 50 KiB 主栈上生成临时对象（SP 越界 22,132 B）。
- 正解：`with_minimum_input()` 是 **`const fn`**，直接
  `static mut DECODER: Mp3Decoder<i16> = Mp3Decoder::with_minimum_input(MIN_INPUT);`
  运行时只 `reset()`；PCM / DMA 组包缓冲一并搬进静态区。

### 8.4 「没播放声音」四处叠加

1. `decode(&[], pcm)` **空输入冲刷无效**（库在 `input.is_empty()` 直接返回零进度）→
   尾帧继续喂**非空**输入并 `decoder.finish()`。
2. 默认 `gapless` 裁剪会吞掉 1~2 KiB 的短发音 → `set_gapless(false)` + `MIN_INPUT = 512`。
3. `es8311::init()` **不解除 DAC 软静音** → 必须显式 `codec.mute(i2c, false)`；
   `volume_set(i2c, 80, None)` 是 0..=100 百分比，不是衰减 dB。
4. `GPIO42` 供电轨原先是 `Audio::new()` 的**局部变量**，函数返回 `Output` 被 drop →
   供电轨掉电。移到 `main.rs` 最前面 `Level::High` + `set_pad_hold(true)`，全程保持。

### 8.5 「声音吱吱响」

- 根因：`esp-hal` 的 `I2sTx::write()` 每次都 `reset_tx()` 复位 FIFO；
  原来每 256 帧（16 ms）重启一次 → 周期性爆音。
- 正解：`DMA_FRAMES = 1024`（64 ms）+ 静态 `STAGE` 攒满一块再发，
  I²S 重启次数 **63 → 16**；PA 开/关各加 10 ms 稳定延时（也消除开关 pop 声）。
- 放大 DMA 缓冲后主栈掉到 42,300 B 触发栈保护 → 配套把 `AUDIO_CAP` 32K→20K
  （后改为 24K）、新增独立 `RX_CAP` 解耦，主栈恢复到 54,588 B。
- 若仍有残余爆音，下一步可考虑**一次性 PSRAM DMA**（one-shot），避免多次 `write()`。

### 8.6 EPD / RTC 时序

- SSD2683 外部面板供电轨**只能开一次并跨刷新保持**；每帧重新上下电会让第二次
  复位/OTP 握手失败、屏幕卡死。`trigger_refresh()` 里的 0x04/0x02 是控制器内部电源，
  与外部供电轨不是一回事。
- PCF8563 读取失败（I²C 错误或 VL 位置 1）返回 `Err`，调用方回退 `default_time()`
  （2026-01-01 00:00:00），保证时间字段永远有值；RTC 无需 NTP 对时。
- RTC 必须在 `Audio::new()` **之后**创建，避免两个设备同时抢共享 I²C。

### 8.7 HTTP 32 KiB scratch 溢出（v0.2.23 的「fetch failed/timeout」）

- 现象：v0.2.23 两次启动都在 `fetch export` 超时，但 v0.2.22 正常；主机侧登录正常。
- 根因：**不是新增 ADC 代码的锅**。词库在几分钟内 32,070 → 33,514 → 34,822 B，
  而 `RX_CAP` 固定 32,768 B，`reqwless::read_to_end()` 返回 `BufferTooSmall`。
- 正解：删掉 `static HTTP_RX` 与 `Api.rx` 字段，让 `fetch_export` / `download` 把
  **目标缓冲（BODY / AUDIO_BUF）直接作为 `rx_buf` 传给 `req.send()`**（零拷贝）。
  login 只用 1024 B 栈缓冲。容量改为 `BODY_CAP=64 KiB`、`AUDIO_CAP=24 KiB`、
  `WORDS` 64→128 条。主栈 53,804 B，仍远离 42,300 B 的危险线。

### 8.8 电池通道误判

- 首版按「8 次采样极差最小」挑通道，选中 GPIO2（≈3.0 V → 0%）。
- 真相：固定 3.0 V 轨极稳、高阻电池分压反而有噪声。
- 正解：按 `|Vbat − 3850 mV| × 4 + spread` 打分，接近锂电标称优先；
  启动时选定通道后固定（`percent_on_channel`），避免每次刷新数字跳变。

### 8.9 诊断期改动已全部还原（可复现性）

- `esp-radio/src/wifi/mod.rs` 的 `DIAG: raw wifi error code` 日志已删。
- `esp-radio/src/compat/timer_compat.rs` 的 `valid_timer_ptr()` DRAM 范围过滤补丁已还原为官方原版
  （备份留在 `tools/patches/…NOTE4-diag.rs`，**仅存档，不参与编译**）。
- v0.2.19 起用官方注册表原版编译，Wi-Fi 仍正常 → **最终固件不依赖任何本地 hack**。

### 8.10 其它工程性坑

| 问题 | 处理 |
| --- | --- |
| `espup` 因工作区 `rust-toolchain.toml` 指向不存在的 `esp` 失败 | 在 `C:/Users/lubro` 下用 `RUSTUP_TOOLCHAIN=stable` 运行；后改手动分段下载安装 |
| 分段下载 `429 Too Many Requests` | 3 workers + 多镜像 + 退避重试 + 保留已完成分片 |
| `py7zr` 无法解 `w64devkit.exe` | 直接跑自解压：`w64devkit.exe -y '-oD:\Workbuddy\note4\tools\toolchain\w64full'` |
| `lld-host.cmd` 里的中文 `REM` 注释破坏 `cmd.exe` | 删掉中文 REM 行 |
| 缺 `DelayNs` trait / `Delay::new()` 非 mut / 未用 `Button` 结构体 | 补 import、改 `let mut`、删死代码 |
| `bat_p1` 等变量在宏之后声明导致 macro hygiene 报错 | 把通道号以参数传入 `battery_pct!($ch)` |

---

## 9. 版本演进时间线

| 版本 | 关键变化 |
| --- | --- |
| 官方 v0.2.6 | 官网发布的音频播放器；上机崩溃在 `wifi_nvs_set` |
| v0.2.7 | 首次从当前源码重编，仍崩溃；PC 符号化定位 NVS |
| v0.2.8 | 加 `wifi_nvs_*` 桩 → `wifi new: Other` |
| v0.2.9 ~ v0.2.16 | 诊断期：Trace/blob 日志、timer 兼容补丁、堆/DRAM 调优、`os_adapter::free` 定位；最终删掉全部 app NVS 桩、改用官方链接脚本 |
| v0.2.17 | 首次干净跑到登录/导出/64 词解析，但在 MP3 播放触发主栈保护 |
| v0.2.18 | `Mp3Decoder` 改 `const fn` 静态构造 → 首次 `play done`，但**无声** |
| v0.2.19 | 修 MP3 输入窗口 / gapless / 尾帧冲刷；实现新的 UK→2s→US→2s→SENT 与按键流程；还原官方注册表源码 |
| v0.2.20 | `codec.mute(false)` + GPIO42 移到 main 全程持有 → **有声音**；加 PCM 非零/峰值诊断 |
| v0.2.21 | 长按圆键关机 + DMA 批量（63→16 次重启）；静态缓冲变大反致栈保护 |
| v0.2.22 | `AUDIO_CAP` 32K→20K、新增 `RX_CAP=32K`，主栈回到 54,588 B → **阶段稳定版** |
| v0.2.23 | 电池百分比 + 5 分钟静默自动换词首版；上机发现 HTTP 32K scratch 溢出、电池通道误判 |
| **v0.2.24** | **零拷贝 HTTP（去 scratch）+ 电池打分/固定通道 + WORDS 128 + 5 min 恢复**；`fetch ok (34822)` / 71 词 / 两段 `play done` / `BAT GPIO5 95%`。**当前已烧录 COM3** |

镜像与日志按版本成对保存在 `site/downloads/note4-word-v0.2.*.bin` 与
`tools/toolchain/boot-v0.2.*.log`，可逐版对照。

---

## 10. 交付物与文件清单

### 10.1 当前交付（v0.2.24）

| 文件 | 大小 | 用途 |
| --- | --- | --- |
| `site/downloads/note4-word-v0.2.24.bin` | 765,568 B | app，烧 `0x10000` |
| `site/downloads/note4-word-v0.2.24-merged.bin` | 831,104 B | 合包，烧 `0x0` |
| `tools/toolchain/boot-v0.2.24-final.log` | — | 最终启动验证日志 |
| `tools/toolchain/boot-auto20s.log` | — | 20 s 超时验证静默换词 |

### 10.2 工程内其它固件 / 镜像

| 路径 | 说明 |
| --- | --- |
| `clock-1s/` | 官方圆时钟参考固件源码（1S/1M/10M 三档），GPIO17/42 用法的原始依据 |
| `tools/toolchain/note4-audio-player-merged.bin` | 官方 v0.2.6 合包（**会崩溃，勿刷**） |
| `tools/toolchain/note4-backup-20261125.bin` | 刷机前原厂 Flash 备份 |
| `tools/toolchain/part-table.bin` | 分区表二进制 |
| `tools/toolchain/note4-test-20s.bin` | 20 s 超时临时测试镜像 |
| `tools/toolchain/uk_sample.mp3`、`favs.json` | 服务端样本，用于离线验证解码/解析 |
| `site/downloads/note4-word-v0.2.7 … v0.2.23*.bin` | 各版 app / 合包历史镜像 |

### 10.3 工具脚本

| 脚本 | 作用 |
| --- | --- |
| `tools/lld-xtensa.cmd` → `lld_xtensa.py` | Xtensa 固件链接包装 |
| `tools/lld-host.cmd` → `gcc_link_wrapper.py` | Windows 宿主链接包装 |
| `tools/msvc_shim.s/.o` | 补 MSVC CRT 符号 |
| `tools/toolchain/capture_boot.py` | DTR/RTS 复位 + 串口抓日志 |
| `tools/toolchain/parallel_download.py`、`fetch_w64.py` | 工具链分段下载 / w64devkit 获取 |
| `site/make_firmware_json.py` | 生成 `site/firmware.json` |
| `tools/patches/…NOTE4-diag.rs` | 已废弃诊断补丁备份 |

---

## 11. 网站 / 模拟器 / OTA 生态

> 本次任务按澄清结果**只烧录 COM3，未发布网站清单**，以下系统保持原状，供后续发版参考。

| 组件 | 路径 | 要点 |
| --- | --- | --- |
| 官网固件清单 | `site/firmware.json` | `schema=1`、`updated=2026-11-25`、8 条固件；音频播放器仍写 **v0.2.6** 且 SHA256 指向官方旧镜像 |
| 清单生成脚本 | `site/make_firmware_json.py` | 扫 `site/downloads/`，按 `META` 补元数据 + 分块 SHA256；`mode=full`→`0x0`、`app`→`0x10000` |
| 官网页面 | `site/index.html` / `main.js` / `style.css` | 固件下载展示 |
| 升级中心客户端 | `simulator-tauri/src-tauri/src/upgrade.rs` | `MANIFEST_URL = "http://123.207.197.43/note4/firmware.json"`；纯 HTTP（**明确拒绝 https**，因为客户端没有 TLS 栈）；清单 → `Vec<ServerFirmware>` → 分块下载到 `firmware-cache/`，配置存 `upgrade-config.json`（与 CWD 无关） |
| 原生模拟器 | `simulator/src/{main,screen,firmware,win32}.rs` | Windows 桌面模拟 EPD |
| Tauri 模拟器 | `simulator-tauri/` | 带 UI 的模拟器 + 升级中心 |

**若要发布 v0.2.24**：把 `note4-word-v0.2.24*.bin` 加入 `make_firmware_json.py` 的 `META`、
更新版本号与说明、重跑脚本生成 `firmware.json`，再上传到 `http://123.207.197.43/note4/`。

---

## 12. 待确认事项与已知不一致

1. **电池引脚/分压比是推断值**（无原理图、无电量计资料）。`DIVIDER=2` 为 1:1 分压假设，
   未做 eFuse ADC 校准，百分比是电压估算而非库仑计。拿到原理图后改
   `battery.rs` 的 `PREFERRED_CHANNEL` / `DIVIDER` / OCV 曲线。
2. **音质（吱吱响是否彻底消除）、按键手感、长按关机、EPD 电池图标观感**需人工感官确认，
   串口日志判断不了。
3. `site/firmware.json` / `make_firmware_json.py` 仍描述官方 v0.2.6，未同步 v0.2.24。
4. `README-audio-player.md` 的「验证状态」仍停留在 v0.2.6 崩溃与「应用层 NVS 强符号桩」的
   错误结论，且构建路径写成 `target-esp/…`（实际是 `target/…`）——**该 README 需按本文 §8 修订**。
5. `src/net.rs` 文件头注释仍写 `AUDIO_CAP=20KiB / 117 段`，而实际常量是
   **24 KiB / 124 段**（`BODY_CAP=64 KiB` 已同步）。属注释滞后，不影响功能。
6. `src/net.rs::download` 的文档注释仍写「先过 scratch 缓冲再拷贝」，实现已改为零拷贝；
   注释待清理。
7. 服务端导出 JSON 仍在增长（64→71 词），`BODY_CAP=64 KiB` 目前余量充足；
   若未来超过 64 KiB 需再评估（或改流式解析）。
8. 旧 `README-word-favs.md` 描述的 v0.1.0 轮播固件已不在 `src/` 中，`src/` 只有学习播放器。

---

## 13. 附录：命令速查与日志关键字

### 13.1 命令速查

```bash
# 环境（每次新开终端都要）
cd "D:/Workbuddy/note4"
export PATH="/d/Workbuddy/note4/tools/toolchain/w64full/w64devkit/bin:/c/Users/lubro/.cargo/bin:$PATH"

# 编译
cargo +esp build --release

# 生成镜像
python -m esptool --chip esp32s3 elf2image --flash-size 16MB \
  -o site/downloads/note4-word-vNEW.bin target/xtensa-esp32s3-none-elf/release/note4-word-clock

# 合包（前缀取官方 0x10000 字节）
python -c "p=open('site/downloads/note4-word-v0.2.22-merged.bin','rb').read(0x10000); a=open('site/downloads/note4-word-vNEW.bin','rb').read(); open('site/downloads/note4-word-vNEW-merged.bin','wb').write(p+a)"

# 烧录 + 验证
python -m esptool --chip esp32s3 --port COM3 chip-id
python -m esptool --chip esp32s3 --port COM3 -b 460800 write-flash 0x10000 site/downloads/note4-word-vNEW.bin

# 抓日志
python tools/toolchain/capture_boot.py COM3 tools/toolchain/boot-vNEW.log 45 115200

# 栈余量
python - <<'PY'
from elftools.elf.elffile import ELFFile
with open("target/xtensa-esp32s3-none-elf/release/note4-word-clock","rb") as f:
    for s in ELFFile(f).iter_sections():
        if s.name in (".stack", ".dram2_uninit"): print(s.name, s["sh_size"])
PY

# 服务端探测（主机侧）
python -c "import urllib.request,json; ... /api/dict/favs/export?embed=0&t=<token>"
```

版本号改 `Cargo.toml` 的 `version`（启动日志会自动打印）。

### 13.2 日志关键字速查

| 关键字 | 含义 |
| --- | --- |
| `NOTE4 audio player vX.Y.Z start` | 版本确认 |
| `scheduler started` / `I2C ready` / `EPD power on` / `ES8311/I2S ready` | 初始化里程碑 |
| `BAT probe:` / `BAT: chosen …` | 电池自探测结果 |
| `I2C probe: ACK at 0x..` | 实挂设备（正常应只有 0x18 / 0x51） |
| `WiFi up` / `login ok (N bytes)` / `fetch ok (N bytes)` / `export parsed: N words` | 联网链路 |
| `decoded N samples / M blocks, nonzero …, peak …, consumed X/Y bytes` | MP3 解码健康度（consumed 应 == Y） |
| `play done` | 一段播放完成 |
| `auto word N (silent)` / `auto timeout -> next word (silent)` | 静默自动换词 |
| `PANIC:` / `Guru Meditation` / `Detected a write to the stack guard` / `Store/LoadProhibited` | 崩溃，需按 §4.5 符号化 PC |

### 13.3 崩溃定位套路

1. 从日志拿 `PC` / `A0` / `EXCVADDR`；
2. 用 `pyelftools` 在 ELF 里按地址找最近符号（历史命中 `wifi_nvs_set`、
   `esp_rtos_timer_delete`、`ets_timer_setfn`、`esp_radio::wifi::os_adapter::free`、
   `nanomp3_core::Decoder::new`）；
3. 结合 `.stack` / `.dram2_uninit` 大小判断是栈、堆还是链接问题；
4. 改完抓新日志与上一版对照（工程里保留了全部 22 份）。
