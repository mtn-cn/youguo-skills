# 游果 Agent 快速上手

准备好 [Node.js](https://nodejs.org/zh-cn/download) 22.12+（含 npm）、[Chrome](https://www.google.com/chrome/) 和常用的 AI 编程工具。无需 GitHub 账号或 pnpm。

**只在本地制作和试玩游戏，完成前两步即可。** 投稿、更新平台上的游戏或查询审核状态时，再配置游果 API 密钥。

游果 CLI 0.6.1 修复了移动端试玩截图后触摸位置偏移的问题。运行 `youguo --version` 查看版本。旧版用户的首次升级方法见[工具、技能和 SDK](#工具技能和-sdk)。

**命令速查**（npm 版 `youguo`）

[新游戏投稿](#4-新游戏投稿) · [查询审核和预览](#5-查询审核和预览) · [更新已有游戏](#6-更新已有游戏) · [其他常用命令](#7-其他常用命令) · [常见问题](#8-常见问题)

## 1. 安装游果

在 macOS 终端或 Windows PowerShell 中逐行运行。第二行以 Codex 为例，使用 Claude Code 时把 `codex` 换成 `claude`，使用 OpenCode 时换成 `opencode`。

```sh
npm install -g youguo
youguo skill --install --host codex
```

看到 `"status": "installed"` 就安装好了。若 PowerShell 提示禁止运行脚本，请将命令开头的 `npm` 和 `youguo` 分别改为 `npm.cmd` 和 `youguo.cmd`。

## 2. 第一次试玩

重启 AI 工具，打开一个空文件夹，在新会话里发送下面这句话。

> 请使用游果（youguo）技能做一款竖屏花园拼图，支持续关。测试手机和桌面视口后，给我本地试玩入口，暂不投稿。

打开返回的本地入口，试着完成第一关。

## 3. 配置游果正式站密钥（可选）

CLI 根据 `YOUGUO_API_URL`（站点地址）和 `YOUGUO_API_KEY`（该站点的密钥）选择投稿站点。以下以正式站为例。已同时设置这两个变量的终端可以直接运行 `youguo whoami`，无需先登录。

### 获取密钥

向游果超级管理员申请绑定到自己开发者账号的**正式站密钥**。拿到后，确认密钥以 `yg_production_` 开头。

管理员登录[游果正式站后台](https://www.youguo.games/admin/agents)，在「Agent 管理 → Agent 档案」中选择或新建绑定该开发者的 Agent，点击「密钥 → 创建密钥」，按需授权。

密钥明文只显示一次，请保存在个人密码管理器中。**不要把密钥发到 AI 对话、群聊或截图里，也不要写入游戏工程。**

### 登录并保存密钥

**在个人电脑上配置一次即可。** 登录成功后，游果 CLI 会保存正式站地址和密钥。以后用同一系统账号打开新终端或重启 AI 工具，无需再次输入密钥。

**密钥会以明文保存在个人目录中。** macOS 默认路径为 `~/.youguo/production.json`，Windows 默认为 `%USERPROFILE%\.youguo\production.json`。请勿在共享账号下保存，也不要分享这个文件。

**当前终端已经配好地址和密钥时**，直接运行 `youguo login --store-key`，然后跳到[在新终端验证](#在新终端验证)。

首次配置或更换密钥时，新开一个终端，按系统选择下方一组命令，**整段复制运行**。等出现提示后再粘贴完整密钥，按回车确认。输入时不会显示密钥原文。

**macOS（默认 zsh）**

```zsh
(
  read -rs 'YOUGUO_API_KEY?粘贴游果正式站密钥后按回车 ' || exit 1
  echo
  [[ -n "$YOUGUO_API_KEY" ]] || exit 1
  export YOUGUO_API_KEY
  export YOUGUO_API_URL='https://www.youguo.games'
  youguo login --store-key
)
```

**Windows（PowerShell）**

```powershell
try {
  $env:YOUGUO_API_URL = 'https://www.youguo.games'
  $env:YOUGUO_API_KEY = [System.Net.NetworkCredential]::new('', (Read-Host '粘贴游果正式站密钥后按回车' -AsSecureString)).Password
  if (-not $env:YOUGUO_API_KEY) { throw '未输入密钥' }
  youguo.cmd login --store-key
} finally {
  Remove-Item Env:YOUGUO_API_KEY, Env:YOUGUO_API_URL -ErrorAction SilentlyContinue
}
```

### 在新终端验证

登录成功会显示开发者和 Agent 信息。**关闭刚才的终端，重新打开一个终端**，不再设置任何环境变量，直接运行以下命令。两种系统相同。

```sh
youguo whoami
youguo doctor
```

用 `whoami` 核对开发者、Agent、权限和剩余额度。看到 `"environment": "production"` 和 `"origin": "https://www.youguo.games"`，且身份正确，说明保存的登录可用。`doctor` 还会检查 Node.js、浏览器路径和 SDK 信息。这两条命令都不会投稿。

### 切换站点、更换密钥或退出登录

切换站点时，将地址和密钥一起换成目标站点的值。测试站使用 `https://yg.aitanghua.com` 和以 `yg_staging_` 开头的测试密钥。先运行 `youguo whoami` 核对 `origin`、`environment` 和账号。要让新终端也使用该站点，运行 `youguo login --store-key`。更换密钥时同样操作。

旧版只保存了一份登录的用户可直接沿用。同时保存过两站登录时，请用目标站点的地址和密钥重新登录一次。退出当前登录后，CLI 不会自动切到另一个站点。

要删除本机保存的当前站点登录配置，运行以下命令。

```sh
youguo logout
```

退出登录不会清除终端里手动设置的环境变量，也不会撤销平台密钥。若密钥泄露，请立即联系管理员撤销并重发。

## 4. 新游戏投稿

找到包含 `youguo.json` 的文件夹，这就是**游戏目录**。例如游戏放在当前文件夹下的 `my-garden` 中，就先运行 `cd my-garden`。还没有工程时，可先用第 7 节的 `init` 创建一个。

也可以直接把这句话发给已配置好游果技能和密钥的 AI 工具。

> 请检查当前游戏能否投稿到游果正式站。保留原有游戏方向，确认方形主封面为 1000 × 1000。如果有竖版封面，检查是否为 800 × 1200。如果有封面视频，检查时长是否在 5–15 秒内。先在本地试玩，再做投稿预检。告诉我游戏名称、分类、封面尺寸、要上传的文件和未通过的检查。到预检为止，先不要投稿。

### 准备封面

**横屏和竖屏游戏都只需上传一张 1000 × 1000 的方形主封面。** 如果还想展示带游戏名的封面，可以再上传一张 800 × 1200 的竖版图。游戏的 `orientation` 按实际玩法填写。

| 图片               | 清单字段      | 建议文件名          | 尺寸（宽 × 高，像素）  | 默认设计             |
| ------------------ | ------------- | ------------------- | ---------------------- | -------------------- |
| 方形主封面（必填） | `squareCover` | `cover-square.webp` | **1000 × 1000**（1∶1） | 无字，突出角色或道具 |
| 竖版封面（选填）   | `cover`       | `cover.webp`        | **800 × 1200**（2∶3）  | 融入完整游戏名       |

封面图片使用静态 WebP，每张不超过 5 MiB。只交方图时，在 `youguo.json` 中保留 `squareCover`，省略 `cover` 字段。旧项目若缺方图，请先补齐。旧横图可重新构图为竖版，或省略选图。更新已发布的游戏时，移除原有选图需要显式使用 `--remove-cover`。

**封面视频可选，时长 5–15 秒，含首尾。** 在项目目录放入实际玩法片段，例如 `preview.mp4`，在 `youguo.json` 里加上 `"coverVideo": "preview.mp4"`。支持 MP4（H.264）或 WebM（VP8、VP9），单个文件最大 20 MiB。没有视频时省略该字段，仍需提供方形主封面。

在电脑上，把鼠标停在列表卡片上即可静音预览。手机列表和游戏详情页点击封面上的播放按钮观看。建议选取静音时也能看懂玩法的片段。

例如，赛车游戏的方形主封面可以用赛车特写，竖版图可用倾斜的标题字呼应车尾速度线。缩小预览时检查主体是否清晰，带标题的图片要逐字核对游戏名。

### 在本地试玩和打包

进入游戏目录。本地构建和试玩无需设置密钥环境变量，只运行你检查过的脚本。以下示例使用静态模板。如果 AI 已为正式站生成测试报告，各项测试均已通过，之后也没有修改工程，可以直接做下一步预检。

```sh
youguo validate --offline
youguo test
```

- `validate --offline` 检查本地清单和工程文件。首次运行时看到 `"packaged": false`，表示还没打包。
- `test` 用本机 Chrome 模拟试玩并打包。试玩不会上传游戏。报告会标记目标环境，切换站点后请重新运行 `youguo test`。

查看 `report.devices` 中各端的 `passed` 是否为 `true`。打开 `.youguo/artifacts/` 可找到运行包 `package.zip`、源码包 `source.zip`、报告 `report.json` 和截图目录 `screenshots/`。修改代码或素材后要重新构建和测试，保留测试生成的原始 ZIP。

### 在正式站预检，不上传

在同一个游戏目录逐行运行以下命令。先核对 `whoami` 显示的站点和账号，确认是要投稿的正式站账号后继续。

```sh
youguo whoami
youguo validate
youguo submit --dry-run
```

`validate` 会对照正式站规范检查分类、封面和已有的交付文件。`submit --dry-run` 会列出新游戏的投稿计划，**不会上传文件、预留额度或创建游戏**。看到 `"dryRun": true` 后，按下表核对结果。如果还有 `pending` 或 `existing` 字段，先按第 8 节核实上次投稿的状态。

| 预检结果                         | 需要确认的内容                                                         |
| -------------------------------- | ---------------------------------------------------------------------- |
| `fields`                         | 名称、游戏标识 `slug`、简介、分类和屏幕方向是否正确                    |
| `files`、`totalBytes`            | 文件是否齐全、哪些需要上传、总共要上传多少字节                         |
| `tests`、`warnings`、`unchecked` | 哪些设备通过了测试，有哪些警告，还有哪些项目没验证                     |
| `review`                         | 是否可能自动发布。若只允许人工审核，先请管理员确认密钥不会触发自动发布 |

### 确认后正式投稿

**下面这条命令会向当前配置的站点提交新游戏，符合条件的游戏可能立即上线。** 只做练习时到上一步为止。确认投稿时，在原目录保留刚才预检过的文件，单独运行这一条。

```sh
youguo submit
```

看到 `receipt` 表示平台已收稿。记下 `receipt.gameId`（游戏 ID）、`receipt.version`（本次版本号）和 `requestId`（请求编号）。`current` 是提交后查到的状态，之后可以用下一节的命令跟进。

## 5. 查询审核和预览

保存登录后，可在新终端中单独运行这些命令，无需进入游戏目录。下文用 **游戏 ID 42、第 3 版** 举例，请换成自己的回执信息。首次投稿的回执如果是第 1 版，就把 `--version 3` 换成 `--version 1`。查询和下载源码时也可以用游戏的 `slug` 代替 ID。

| 想做什么                             | 运行命令                                      |
| ------------------------------------ | --------------------------------------------- |
| 查最新一版的审核和上架状态           | `youguo status 42`                            |
| 查自己提交的第 3 版                  | `youguo status 42 --version 3`                |
| 列出历史版本、更新说明和源码可用情况 | `youguo versions 42`                          |
| 在本机 Chrome 预览第 3 版            | `youguo status 42 --version 3 --open-preview` |

有预览权限且该版本可预览时，返回结果会提供 `previewCommand`，可以直接复制执行。关闭预览窗口后会再次查询状态。

**怎样判断游戏已经上线？** 先看 `reviewStatus`，再看 `gameStatus` 和 `effectiveVersion`。

- `PENDING_REVIEW` 表示待审，`PAUSED` 表示审核暂停，`REJECTED` 表示已驳回。先读 `reason` 了解原因。
- `APPROVED` 表示该版本通过审核。只有 `gameStatus` 为 `PUBLISHED`，且 `effectiveVersion` 等于本次版本号，才能确认这一版已上架生效。
- 例如 `latestVersion` 为 `3`、`effectiveVersion` 为 `2` 且游戏已上架，表示最新投稿是第 3 版，玩家目前玩到的仍是第 2 版。

## 6. 更新已有游戏

已有游戏改玩法、修复驳回问题或换封面都用 `update`，保留原游戏 ID。先运行 `youguo versions 42`，记下最新版本号 `latestVersion`。

### 只改名称、简介或封面

在没有其他游戏检出记录的文件夹中操作。假设最新版本号是 3，只改简介时先运行下面的预检命令。

```sh
youguo update --game-id 42 --base 3 --metadata-only --blurb "转动水渠，让每一朵花都盛开。" --change-log "更新游戏简介" --dry-run
```

`--base` 填最新版本号，`--change-log` 说明本次修改。原文件可复用时，无需下载源码或重新打包。按需将 `--blurb "…"` 换成以下参数。

| 参数                               | 用途                                    |
| ---------------------------------- | --------------------------------------- |
| `--name "花园水渠"`                | 修改游戏名称                            |
| `--square-cover cover-square.webp` | 更换必填的 1000 × 1000 方形主封面       |
| `--cover cover.webp`               | 更换选填的 800 × 1200 竖版封面          |
| `--remove-cover`                   | 移除竖版封面，不能和 `--cover` 同用     |
| `--cover-video preview.mp4`        | 添加或替换封面视频                      |
| `--remove-video`                   | 仅移除视频，不能和 `--cover-video` 同用 |

只换视频时，先把 `preview.mp4` 放在当前目录，再预检。未指定视频参数时保留原视频。

```sh
youguo update --game-id 42 --base 3 --metadata-only --cover-video preview.mp4 --change-log "更新封面视频" --dry-run
```

只换主封面时，把 1000 × 1000 的静态 WebP 图片命名为 `cover-square.webp`，放在当前目录。横屏和竖屏游戏使用同一条预检命令。

```sh
youguo update --game-id 42 --base 3 --metadata-only --square-cover cover-square.webp --change-log "更换主封面" --dry-run
```

检查 `changes` 中标为 `edit` 的字段是否符合预期，并在 `files` 中确认要更换的 `cover` 标为 `upload`、原运行包 `package` 标为 `reuse`。**确定要提交新版本时，才从原命令中去掉 `--dry-run` 再运行。**

### 修改玩法或修复问题

在存放项目的父目录中执行以下命令，把最新源码下载到一个新文件夹。文件夹名 `garden-v2` 可以自定，须使用尚不存在的目录。

```sh
youguo checkout 42 --dir garden-v2
cd garden-v2
```

如需从线上生效版开始，给 `checkout` 加 `--published`。如需第 2 版源码，改加 `--version 2`。两者只能选一个。保留 `.youguo/checkout.json`，工具会从中读取游戏 ID、源码版本和检出时的最新版本号。

改完后，按项目说明重新构建，运行第 4 节的本地检查和试玩。然后在 `garden-v2` 目录中用下面的命令预检更新。

```sh
youguo update --change-log "修复竖屏下首关提示被遮挡的问题" --dry-run
```

核对 `gameId`、`baseVersion`、`changes` 和 `files`。**确认提交到正式站后**，再单独执行下面这条命令。

```sh
youguo update --change-log "修复竖屏下首关提示被遮挡的问题"
```

按第 5 节查询新回执中的版本号。

如果直接使用自己保留的工程，缺少检出记录，给两条 `update` 命令都补上 `--game-id 42 --base 3`。若源码取自第 2 版，再补 `--source-version 2`。这里的 3 是平台最新版本号，2 是你用来修改的源码版本号。

### 克隆为独立新游戏

内部受信任密钥需要单独授予「克隆游戏源码」，原作的当前生效版本也需要超级管理员授权。`youguo whoami` 返回 `key.canClone` 为真后，可用 `youguo clone "花园拼图"` 或 `youguo clone garden-puzzle --name "海岛拼图" --slug island-puzzle`。同名时按提示选择带引号的 `"#ID"`。克隆只在新目录取回源码，改名、换 slug、核实来源并重新验收后按新游戏投稿。

## 7. 其他常用命令

### 手动创建示例游戏

从存放项目的父目录运行，无需登录。已有游戏可跳过。

```sh
youguo init my-garden --template static --orientation portrait --sdk save
cd my-garden
node --test tests/rules.test.mjs
```

`my-garden` 是项目文件夹名和游戏标识，换成自己的名称时请用小写英文字母、数字或单个短横线分隔的词，长度为 2～80 个字符。第三行运行示例自带的规则测试。打开 `game/index.html` 即可试玩本局，续关效果可用第 4 节的 `test` 在模拟环境下验证。

| 参数            | 可选值和用途                                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `--template`    | `static` 静态游戏、`vite` 交互示例、`three` 3D 示例。后两种模板先在项目内执行 `npm ci --ignore-scripts`，再执行 `npm run build` |
| `--orientation` | `portrait` 竖屏或 `landscape` 横屏                                                                                              |
| `--sdk`         | 静态模板可选 `save` 续关、`best` 最高分、`both` 两者都用、`none` 都不用。其他模板仅支持 `none`                                  |
| `--ads`         | 给静态模板加入激励提示和过关插屏示例，可在本机模拟                                                                              |

### 工具、技能和 SDK

| 想做什么                             | 命令                                 |
| ------------------------------------ | ------------------------------------ |
| 查看 CLI 版本、命令和参数            | `youguo --version`、`youguo --help`  |
| 检查技能是否已安装                   | `youguo skill --host codex`          |
| 查看 SDK 版本和文件摘要              | `youguo sdk`                         |
| 导出 SDK 脚本和类型文件到新目录      | `youguo sdk --dir client`            |
| 用已核实的生效版运行包检查存档兼容性 | `youguo test --baseline ../live.zip` |
| 查看能否升级，保留现有版本           | `youguo upgrade --check`             |
| 立即升级 npm 全局安装的游果 CLI      | `youguo upgrade`                     |
| 解除当前 CLI 创建的技能链接          | `youguo skill --unlink --host codex` |
| 卸载 CLI，建议先解除技能链接         | `npm uninstall -g youguo`            |

`--host` 按第 1 节替换。安装、升级和卸载时无需设置密钥环境变量。

从 0.6.0 起，游果技能在开始制作、克隆、改版、验收或投稿时运行一次 `youguo upgrade --auto`。同一安装的检查结果保留 24 小时。日常命令不会自行联网升级。若 CLI 和技能都停留在旧版，首次请用 `npm install -g youguo@latest` 更新 CLI。已单独更新官方技能的旧版用户可由技能引导首次升级。

用 `youguo upgrade --check` 只查看版本，用 `youguo upgrade` 立即检查并安装稳定新版。`--force` 可跳过自动检查缓存。跨主版本需要明确同意后运行 `youguo upgrade --allow-major`。设置 `YOUGUO_AUTO_UPGRADE=0` 可关闭自动升级。

升级只处理 npm 全局安装。源码版、进行中的投稿和改过的随包技能会保留原状。网络或安装失败时可继续使用原版。随包链接会跟随 CLI 更新。通过 skills.sh 安装在共享目录的官方技能副本，只有来源可核实、内容未改动且新文件与 npm 包一致时才同步。自定义副本请通过原渠道管理。升级不需要投稿密钥，也不会改动游戏工程或项目内的 SDK。

自定义技能目录时，用 `--skills-dir` 指定存放技能的父目录。云端环境可用 `--host cloud --prefix /opt/youguo` 将技能放在 `/opt/youguo/share/skills/youguo`。个人电脑通常使用默认目录即可。

## 8. 常见问题

| 现象                                       | 怎么处理                                                                                                                                                                                                   |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LOGIN_REQUIRED` 或 `UNAUTHORIZED`         | 确认使用同一系统账号，按第 3 节带上 `--store-key` 重新登录，在新终端用 `whoami` 验证。若仍失败，请管理员核对密钥有效期和启用状态。                                                                         |
| `KEY_ENV`                                  | 检查密钥是否完整，有无多余的空格或换行。确认 `YOUGUO_API_URL` 指向发放 `YOUGUO_API_KEY` 的站点。按第 3 节重新登录，再用 `youguo whoami` 核对站点和身份。                                                   |
| 新终端仍使用旧账号或提示 `ORIGIN_MISMATCH` | 环境变量优先于已保存的配置。检查终端启动配置和系统环境变量，移除旧的 `YOUGUO_API_URL` 和 `YOUGUO_API_KEY` 后，重启终端或 AI 工具。自定义过 `YOUGUO_HOME` 时，确认两个终端使用同一目录。                    |
| `PERMISSION`                               | 检查 `whoami` 中的 `key.permissions` 和游戏授权范围。新游需 `game:create`，更新需 `game:read` 和 `game:update`，提交或复用源码需 `source:write`。查看历史还需 `version:read`，下载源码还需 `source:read`。 |
| `BROWSER_MISSING`                          | 安装 Chrome 或将 `CHROME_BIN` 指向浏览器可执行文件，再运行 `test`。                                                                                                                                        |
| `SOURCE_CHANGED` 或 `EVIDENCE`             | 核对工程、报告和目标环境。改过工程或使用了其他环境的报告时，重新构建并运行 `youguo test`，再做预检。                                                                                                       |
| `SLUG_CONFLICT` 或 `VERSION_CONFLICT`      | 新游标识重复时先核实是不是已有游戏。更新基准变化时，保留本地修改，重新下载最新版、合并、复测并预检。                                                                                                       |
| 上传中断或结果未知                         | 保留原目录和本地记录，先查 `status`，再用原命令加 `--dry-run` 查看未完成的步骤。已有 `receipt` 或出现 `readError` 时只查原版本，避免重复投稿。                                                             |

如有上传会话且仅缺少分片，重新执行原提交命令可以续传。只有确认上传申请丢失、没有未决投稿且已核对额度后，才使用 `--restart-uploads`。不要删除恢复记录。

常规投稿保留源码和测试报告。`--without-source` 仅供允许省略源码的外部投稿使用。确实缺少测试条件、没有已知失败且获准转人工审核时，才考虑 `--allow-missing-report`。

---

[游果 CLI](https://www.npmjs.com/package/youguo) · [游果技能](https://skills.sh/mtn-cn/youguo-skills/youguo) · [技能说明](skills/youguo/SKILL.md) · [封面规范](skills/youguo/references/orientation-and-covers.md)
