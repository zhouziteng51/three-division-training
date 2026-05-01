# 三分化训练 MVP

这是一个面向新手健身房用户的三分化训练 Web App MVP。项目目标不是先做一个自由排课工具，而是把固定三分化课程做成可跟练、可记录、可逐步调整的训练现场工具。

原始产品共创记录已归档在 [docs/三分化训练-对话记录.md](docs/三分化训练-对话记录.md)。如果只想快速接手项目，优先阅读本 README 和 `docs` 下的接手包文档。

## 当前状态

已实现的 MVP 主链：

- 首页：展示三天训练入口、继续未完成训练、最近一次训练和历史入口。
- 首次设置：采集用户可用器械，用于训练中的替代动作推荐。
- 训练流：从热身进入正式动作，按动作逐组记录重量、次数、RPE。
- 动作支持：每个动作有动作提示、常见错误、替代动作、视频入口和术语提示。
- 自动替代：当用户缺少某些器械时，在训练页提示可替代动作。
- 本地存储：通过 `localStorage` 保存用户设置、进行中训练和历史记录。
- 历史记录：展示训练列表、训练详情、同训练日上一次对比。
- 完成页：展示本次总训练量、最佳单组、平均 RPE、训练量变化和动作级下次建议。

当前三分化内容：

- Day 1：胸肩三头
- Day 2：背后三角二头
- Day 3：腿股四头腘绳肌

Day 3 已按视频关键帧截图校准组数、次数和动作要点。截图里所有动作都标注为「不到力竭重量」或「根据力量能力选择是否负重」，所以项目不会给所有用户硬编码固定重量，而是通过 RPE 和完成情况给出下次调整建议。

## 技术栈

- React 19
- TypeScript
- Vite
- ESLint
- 浏览器 `localStorage`

项目当前没有账号系统、后端服务、数据库、云端同步或第三方 UI 组件库。

## 启动命令

```bash
npm install
npm run dev
```

常用检查：

```bash
npm run build
npm run lint
```

## 目录结构

```text
src/
  App.tsx                         # 单页应用主状态与页面切换
  components/                     # 训练页、热身、记录、抽屉等可复用组件
  data/
    program.ts                    # 三分化训练日、动作、热身、替代动作、视频入口
    glossary.ts                   # RM、RPE、组间歇、节奏等术语解释
    setup.ts                      # 器械选项
  hooks/
    useWorkoutReducer.ts          # 训练流程 reducer
  lib/storage/
    appStorage.ts                 # localStorage 封装与兼容读取
  pages/                          # 首页、设置页、训练页、完成页、历史页
  types/
    training.ts                   # 训练内容、日志、状态、动作等核心类型
  utils/
    workoutInsights.ts            # 训练量、最佳组、历史对比等计算

docs/
  PRD.md
  决策记录.md
  开发日志.md
  下一阶段计划.md
  三分化训练-对话记录.md
```

## 接手阅读顺序

1. [docs/PRD.md](docs/PRD.md)：理解产品目标、用户、MVP 范围和成功指标。
2. [docs/决策记录.md](docs/决策记录.md)：理解为什么这样做，以及哪些事第一版不做。
3. [docs/开发日志.md](docs/开发日志.md)：理解已经完成的阶段和关键实现模块。
4. [docs/下一阶段计划.md](docs/下一阶段计划.md)：理解第 7 阶段已完成内容和后续开发方向。
5. [docs/三分化训练-对话记录.md](docs/三分化训练-对话记录.md)：需要追溯原始上下文时再读。

## 关键代码入口

- [src/App.tsx](src/App.tsx)：应用主控、视图切换、历史与完成记录衔接。
- [src/data/program.ts](src/data/program.ts)：训练内容资料库，是新增动作、热身、替代动作的核心入口。
- [src/types/training.ts](src/types/training.ts)：训练内容和训练日志的数据契约。
- [src/lib/storage/appStorage.ts](src/lib/storage/appStorage.ts)：本地持久化封装。
- [src/utils/workoutInsights.ts](src/utils/workoutInsights.ts)：完成页和历史页的训练数据计算。

## 当前限制

- 所有数据只保存在当前浏览器的 `localStorage`，换浏览器或清缓存会丢失。
- 没有登录、云同步、多人使用、数据导出和后台内容管理。
- 没有自动倒计时休息器，当前只展示建议休息时间。
- 没有单元测试或端到端测试，主要依赖 `build`、`lint` 和手动走查。
- 当前没有用户个人能力评估，所以 Day 3 的重量采用「不到力竭 / 是否负重」口径，不给固定公斤数。
