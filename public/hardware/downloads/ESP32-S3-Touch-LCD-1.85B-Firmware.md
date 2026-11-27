# ESP32-S3-Touch-LCD-1.85B 单词机固件说明

版本：v0.1.0 · 构建：release · 镜像：`s3-touch-185b-word-player.bin`

## 简介

本固件运行在微雪 ESP32-S3-Touch-LCD-1.85B 电子徽章开发板上。设备连接 `U1` Wi-Fi，
用账号 `lubroky` 登录 EnglishRepeat 服务，拉取收藏单词并在 1.85 寸 360×360 圆形彩屏上
显示单词、英美音标、中文解释与收藏例句；进入单词时通过板载 ES8311 编解码器和功放
依次播放英式发音、美式发音与例句发音。

固件使用 Rust / esp-hal / embassy 编写（`no_std`），包含 OTA 自动升级能力。

## 硬件规格

| 项目 | 参数 |
| --- | --- |
| 主控 | ESP32-S3R8，Xtensa LX7 双核 240 MHz，8 MB PSRAM / 16 MB Flash |
| 屏幕 | ST77916，1.85 寸 360×360 圆形 IPS，QSPI，RGB565 |
| 触控 | CST816S，I2C 0x15，SCL=10 / SDA=11 / RST=1 |
| 音频 | ES8311（I2C 0x18）+ NS4150B 功放；MCLK=2 / BCLK=48 / LRCK=38 / DOUT=47 / PA=9 |
| 屏幕引脚 | PCLK=40 / D0=46 / D1=45 / D2=42 / D3=41 / CS=21 / RST=3 / BL=5 |
| 按键 | BOOT=GPIO0；硬件 PWR 键长按 2 秒开关机（电源芯片实现） |

## 操作

- 屏幕左 1/3 轻点（或右滑）：上一个单词。
- 屏幕右 1/3 轻点（或左滑）：下一个单词。
- 屏幕中间轻点、BOOT 短按：重复播放当前单词的三段发音。
- 屏幕长按、BOOT 长按 2 秒：进入设置页。
- 设置页：自动升级 ON/OFF、检查新版本（下载进度 + 校验 + 自动安装）、返回。
- 开机自动检查一次新版本；5 分钟无操作自动静默切到下一个词。

> 注意：本板没有独立的左/右实体按键，官方硬件 PWR 键的长按开关机由电源芯片完成，
> 固件无法读取该键，所以“左/右/中”交互实现在触摸屏上，BOOT 键作为快捷补充。

## 单词接口

| 用途 | 接口 |
| --- | --- |
| 登录取 token | `POST http://123.207.197.43/Lab/EnglishRepeat/api/auth/login` |
| 收藏词导出 | `GET .../api/dict/favs/export?embed=0&t=<token>` |
| 英/美发音 | 导出字段 `uk_audio` / `us_audio` |
| 例句发音 | 导出字段 `sentence_audio` |

当前服务端音标与收藏例句字段多为空，固件会留白；数据补齐后自动显示与播放。

## 烧录

保留原厂 bootloader（0x0）。原厂分区表只有 ota_0；本固件的分区表把未使用的
assets 分区改为 ota_1，形成 factory + ota_0 + ota_1 双 OTA 槽。首次烧录需写分区表，
并在写完后擦除 otadata（0xd000），让引导程序回到 factory：

```bash
python -m esptool --chip esp32s3 --port COMx --baud 921600 erase-region 0xd000 0x2000
python -m esptool --chip esp32s3 --port COMx --baud 921600 write-flash \
  0x8000 s3-touch-185b-partitions.bin \
  0x20000 s3-touch-185b-word-player.bin
```

分区布局：nvs=0x9000/16 KB、otadata=0xd000/8 KB、phy_init=0xf000/4 KB、
factory=0x20000/0x692000、ota_0=0x6c0000/4 MB、ota_1=0xac0000/4 MB。
factory 的 subtype 必须为 `0x00`，否则 bootloader 会跳过并错误启动原厂 ota_0。

## OTA

- 清单：`http://123.207.197.43/hardware/downloads/s3-touch-185b-firmware.json`
- 镜像：`http://123.207.197.43/hardware/downloads/s3-touch-185b-word-player.bin`

固件按 HTTP Range 分块下载并计算 SHA-256，校验通过才激活 OTA 分区并重启。
每次重生成镜像必须同步更新清单的 `size` 与 `sha256`。

## 状态

v0.1.0 已完成交叉编译与镜像校验（785,552 B，SHA256
`5b71c2848e23a9612b805046ac52139d65c39861b09ba97560177943125895b8`），
并已在设备上烧录验证：从 factory 分区启动，WiFi、登录、73 个收藏词解析与
英/美音频解码日志均正常。修复版改为整段解码后再连续写 I2S，消除播放中的
周期性爆音。屏幕显示与放音需现场确认。
