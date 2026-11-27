# ESP32-C5 Touch LCD 1.69 固件接口文档

> **状态：移植中（Port in progress）**
> 本文是**接口规划与移植说明**，不是已交付的固件。ESP32-C5 板尚未在真机上编译、烧录或验证。
> 文中可工作的实现细节来自 NOTE4（ESP32-S3）固件 **v0.2.24**；涉及 C5 的部分是基于公开规格的推导，
> 引脚编号、分区表与外设地址必须以实际原理图和数据手册核对后才能落地。

| 项目 | 内容 |
|---|---|
| 目标板 | ESP32-C5-Touch-LCD-1.69（Weixue / Waveshare） |
| 文档版本 | 2026-11-27 · draft 0.1 |
| 参照实现 | NOTE4 firmware v0.2.24（`firmwareDOC.md`） |
| 在线阅读 | `/hardware/firmware.html` |
| 宣传视频 | `/hardware/media/one-idea-20s.mp4` |

---

## 1. 文档状态与范围

本页回答三个问题：**这块板子上有什么**、**固件怎么构建与烧录**、**服务端接口长什么样**。

- 已实现并验证的部分：NOTE4 上的 WiFi 登录、词库导出、MP3 解码播放、电池百分比、5 分钟静默换词、长按开关机。
- 规划中的部分：把上述能力移植到 RISC-V 的 ESP32-C5，并新增**多设备联机**（聊天 / 好友 / 联机小游戏）。
- 明确未做：没有为 C5 编译过固件镜像，没有实机烧录，没有抓取过 C5 的启动日志，没有实测引脚与电量计分压比。

## 2. 硬件规格（公开资料）

| 项目 | 规格 |
|---|---|
| 主控 | ESP32-C5HR8，RISC-V 单核 240 MHz |
| 存储 | 16 MB Flash，8 MB PSRAM |
| 屏幕 | 1.69 英寸，240×280，ST7789V2（SPI） |
| 触控 | CST816T（I2C） |
| 无线 | Wi-Fi 6（2.4 / 5 GHz 双频）、BLE 5、Thread / IEEE 802.15.4 |
| 音频 | ES8311 编解码器（I2C 配置 + I2S 数据），板载麦克风与扬声器 |
| 电源 | BQ27220 电量计，USB-C 供电与烧录 |
| 传感器 | QMI8658 IMU、PCF85063 RTC |
| 扩展 | GPIO / I2C / UART 焊盘 |

## 3. 板载总线与器件地址

以下为 NOTE4 实测地址在同类器件上的**推导值**，C5 板上须重新扫描确认：

| 器件 | 总线 | 预期地址 | 状态 |
|---|---|---|---|
| ES8311 音频编解码 | I2C | `0x18` | 待实测 |
| PCF85063 RTC | I2C | `0x51` | 待实测 |
| CST816T 触控 | I2C | `0x15` | 待实测 |
| BQ27220 电量计 | I2C | `0x55` | 待实测 |
| ST7789V2 LCD | SPI | — | 待核对 DC / RST / CS 引脚 |
| I2S 音频 | MCLK / BCLK / WS / DOUT | — | 引脚映射待原理图 |

NOTE4 上的经验教训（移植时直接复用）：

- ES8311 上电后默认静音，必须显式 `codec.mute(i2c, false)`，否则「没声音」。
- I2S 频繁调用 `write()` 会重置 FIFO，产生「吱吱响」；改为 DMA 批量写入可消除。
- 电池通道用 ADC 自探测后固定，按接近锂电标称电压打分选通道，再按分压比换算百分比；分压比须按原理图校准。
- GPIO 电源锁存与 pad hold 必须在关机宏里显式释放，否则长按开机失效。

## 4. 工具链

| 项目 | 值 |
|---|---|
| Rust 目标三元组 | `riscv32imac-unknown-none-elf` |
| HAL | `esp-hal 1.2.2`（已带 `esp32c5` feature） |
| 无线 / RTOS | `esp-radio`、`esp-rtos`、`embassy-*` |
| 构建 | `cargo +esp build --release`，`build-std = ["core", "alloc"]` |
| 链接 | `-Tlinkall.x`（使用 esp-radio 官方 linker script，勿加 `--allow-multiple-definition`） |

`.cargo/config.toml` 参考（与 NOTE4 的区别只在 target 三元组）：

```toml
[build]
target = "riscv32imac-unknown-none-elf"

[target.riscv32imac-unknown-none-elf]
rustflags = ["-C", "link-arg=-Tlinkall.x"]

[unstable]
build-std = ["core", "alloc"]

[env]
ESP_HAL_CONFIG_INIT_STACK_PTR_RANGE_CHECK = "false"
```

> NOTE4 踩过的坑：曾为绕开 NVS 链接错误加了应用层 NVS 桩与 `--allow-multiple-definition`，
> 结果引发 RTOS 崩溃。正确做法是使用官方 linker script，不加多定义 flag。

## 5. 镜像与烧录

分区表沿用 NOTE4 规划（最终值待 C5 原理图与 Flash 布局确认）：

| 分区 | 偏移 | 大小 | 说明 |
|---|---|---|---|
| bootloader / partition table | `0x0` / `0x8000` | — | 由 espflash / esptool 生成 |
| factory app | `0x10000` | `0x100000` | 应用镜像 |

常用命令：

```bash
# 单应用镜像
esptool write-flash 0x10000 app.bin

# merged 整包（含 bootloader + 分区表）
esptool write-flash 0x0 note4-c5-merged.bin

# 抓启动日志
python tools/toolchain/capture_boot.py COM3
```

esptool v5 会自动做 hash verify；烧录后必须抓一次 boot log 再判定成功。

## 6. 服务端 API

沿用 NOTE4 的服务端（v0.2.24 已跑通）：

| 用途 | 方法与路径 | 说明 |
|---|---|---|
| 登录取 token | `POST /api/auth/login` | 返回 JSON，取 `t` |
| 导出词库 | `GET /api/dict/favs/export?embed=0&t=<token>` | 返回词库 JSON，`embed=0` 不带音频 |
| 旧接口 | `GET /api/dict/favs?t=<token>` | **已失效**，返回 token invalid |

客户端约束（来自实际故障修复）：

- HTTP 响应直接写入目标缓冲，不要先读通用 scratch 再拷贝；`BODY_CAP = 64 KiB`、`AUDIO_CAP = 24 KiB`。
- 词库会随时间增长（NOTE4 实测 32,070 → 34,822 B，曾触发 `read_to_end()` 的 `BufferTooSmall`），`WORDS` 容量已扩到 128。
- MP3 为 MPEG2 Layer3 / 40 kbps / 16 kHz mono；解码器空输入不会 flush，短片不要用 `gapless`；
  `Mp3Decoder` 约 23 KiB，须放 `static` 避免爆主栈。

## 7. 功能规格（移植目标）

1. **多设备联机**：Wi-Fi 6 / BLE 5 / 802.15.4 板间直连，支持聊天、好友列表与联机小游戏。
2. **显示**：1.69 寸触控屏替代电子墨水屏，卡片式 UI + 触控翻页。
3. **音频**：ES8311 播放词音 / 提示音，沿用 NOTE4 的静态 PCM + DMA batching 方案。
4. **电源**：BQ27220 电量计 + 屏上电池百分比；长按圆键开关机。
5. **自动换词**：5 分钟静默换词（只刷新卡片、不下载、不发音）。
6. **AI agent 流程**：给一句话想法 → agent 自动读规格、认引脚、装工具链、构建、烧录、按 boot log 自动修复。

## 8. 与 NOTE4 的差异及待办

| 差异 | 说明 | 待办 |
|---|---|---|
| 架构 | Xtensa → RISC-V | 重定目标三元组，重跑全部链接脚本 |
| 显示 | 电子墨水 → ST7789V2 触控 | 新写显示驱动与触控事件 |
| 无线 | Wi-Fi 4 → Wi-Fi 6 双频 + BLE 5 / Thread | 实现多设备发现与组网 |
| 电池 | ADC 分压自探测 → BQ27220 电量计 | 校准分压比 / 电量计配置 |
| 分区 | 已验证 | 按 C5 Flash 布局复核 |

**下一步清单**：拿原理图 → I2C 地址扫描 → 引脚映射 → 编译最小 hello → 抓 boot log → LCD / 触控 → WiFi 登录 → 词库导出 → 音频 → 电池 → 联机。

## 9. 命令速查

```bash
rustup target add riscv32imac-unknown-none-elf   # 或走 espup 的 +esp 工具链
cargo +esp build --release
esptool write-flash 0x10000 app.bin
esptool erase-flash                              # 仅排障时使用
python c5-port/build_slides.py                   # 重生成五张宣传图
python c5-port/build_video.py                    # 重生成 20 秒视频（纯切换、带音轨）
python c5-port/build_audio.py                    # 重生成恐龙低吼音床
```

---

*AvokodoLab · 2026-11-27 · 本文为接口规划，未承诺已交付 C5 固件。*
