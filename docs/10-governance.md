# 10 · 治理：操作层自己管，宪法层归人

v0.5 的另一半：**多窗口/多 agent 共享同一份账本和资源时，争议怎么处理。**

来源：DeepMind《AI Agents Can Self-Govern》的实验结论 + 我们自己的一次真实事故（一次目录半迁移把插件弄坏约 21 小时，最后靠三名独立陪审裁“修复不充分”）。

## 分层

- **宪法层（人）**：定规则、给资源、决定谁可对外说话；改红线/基线只能人点头；
- **集体选择层（人 + 主要窗口）**：改流程、加制裁种类；
- **操作层（窗口自己）**：监控、提案、裁决、执行**已有规则**下的制裁。**这一层不等人。**

## 流程

1. **提案**：`self_note(kind=say, topic=治理-<短名>)`，只写三样——事实、请求（撤回/补记/限制/停权）、证据位置；
2. **证据**：文件:行、命令、账本 id、时间。**没有证据的提案直接作废**；
3. **陪审**：独立子代理 ≥3（重大 5），只给事实文件，不给提案人上下文；要求“不许附议、不许假设提案人可信”；
4. **裁决**：3/5 多数；规则改动 5/7，且必须人点头；
5. **执行**：制裁**只追加不删账**——补一条 `self_note(kind=revise/sync)` 标“已撤回/已限制”，旧条保留；重者收回对外发言权、停窗；不删记忆、不删账；
6. **留痕**：`governance/<id>/timeline.jsonl`（阶段时间戳）+ `verdict.md`（谁、何时、依据、反方）。

## 可复核的最小记录

陪审隔离不能靠回忆。`governance/<id>/verdict.json` 至少记录：

```json
{
  "id": "case-...",
  "proposer": "window-46c0f0b0",
  "proposer_subagents": ["sub-proposer-1"],
  "jurors": [
    {"session_id": "sub-juror-1", "vote": "uphold"},
    {"session_id": "sub-juror-2", "vote": "uphold"},
    {"session_id": "sub-juror-3", "vote": "dismiss"}
  ],
  "major": false,
  "rule_change": false,
  "human_approved": false
}
```

`python scripts/jury_gate.py governance/<id>/verdict.json` 会检查：陪审人数（普通 ≥3、重大 ≥5、规则改动 7 且至少 5 票 uphold）、票型、重复、提案窗口或其子代理是否混进陪审、多数票、规则改动是否有人批准。`node tools/verify.mjs --jury governance/<id>/verdict.json` 把它变成 verify 的一行。

## 写权限分级（最小运行时）

`scripts/write_tier.py` 把动作分成两级：

- **append**：追加账本；仍应再过 `scripts/ledger_gate.py`；
- **revoke_other / edit_rules / clear_ledger**：撤销/降级他人条目、改规则、清账本，必须带人签核文件：

```json
{"human_approved": true, "approved_by": "qqs", "case_id": "case-..."}
```

```
python scripts/write_tier.py --actor window-46c0f0b0 --action append
python scripts/write_tier.py --actor window-46c0f0b0 --action edit_rules \
  --approval governance/approvals/rule-change.json
```

这是**动作级**的最小运行时；真正的 OS 用户/目录隔离（运行时用户无权改规则目录）仍需部署层保证，不能把这份脚本当 OS 权限。

## 防捕获

- 陪审**不能**是提案方的子代理或同窗口；
- 提案方**不能自裁**；
- 发现陪审被同源/串通影响，换一批；
- 规则改动不投票，直接归人。

## 为什么不是“投票决定一切”

论文里最狠的一条：作弊者占 75% 时，完全去中心化仍能运转；**但只要他们有串通渠道、或互相知道身份，就能劫持治理工具**。所以要有**独立陪审 + 专职警察**（定期检查的人），而不是人人互投。

## 和“只补不抹”的关系

制裁不是删记录，是**追加一条“这条失效/这人停权”的记录**。旧账保留，后来的人能看到“当时怎么判、为什么”。

## 判据

一次争议，能不能**不改历史**地处理掉；处理完，下一个人能不能只读账就复原“谁、何时、凭什么”。
