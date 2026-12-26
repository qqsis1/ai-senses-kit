#!/usr/bin/env python3
"""写权限分级：把“规则改动归人”变成可执行的入口。

用法：
    python scripts/write_tier.py --actor window-46c0f0b0 --action append
    python scripts/write_tier.py --actor window-46c0f0b0 --action edit_rules \
        --approval governance/approvals/rule-change.json

动作：
- append        追加账本（仍应再过 ledger_gate.py）
- revoke_other  撤销/降级他人的条目
- edit_rules    修改规则/红线
- clear_ledger  清空账本

后三类必须带一份人签核文件：{"human_approved": true, "approved_by": "qqs", "case_id": "..."}。
这只是动作级的最小运行时；真正的 OS 用户/目录隔离仍由部署层保证。
"""
import json
import sys

OPEN_ACTIONS = {"append"}
HUMAN_ACTIONS = {"revoke_other", "edit_rules", "clear_ledger"}


def check_write(actor: str, action: str, approval: dict | None = None):
    actor = str(actor or "").strip()
    if not actor:
        return False, ["缺 actor（谁在写）"]
    if action not in OPEN_ACTIONS | HUMAN_ACTIONS:
        return False, [f"未知动作：{action}"]
    if action in OPEN_ACTIONS:
        return True, []
    why = []
    if not isinstance(approval, dict):
        return False, ["该动作需要人签核文件（--approval）"]
    if approval.get("human_approved") is not True:
        why.append("approval.human_approved 不是 true")
    if not str(approval.get("approved_by", "")).strip():
        why.append("approval 缺 approved_by")
    if not str(approval.get("case_id", "")).strip():
        why.append("approval 缺 case_id")
    return (not why), why


def main() -> int:
    args = sys.argv[1:]
    def take(k):
        if k in args:
            i = args.index(k)
            return args[i + 1] if i + 1 < len(args) else ""
        return None
    actor = take("--actor")
    action = take("--action")
    approval_path = take("--approval")
    if not actor or not action:
        print(__doc__)
        return 1
    approval = None
    if approval_path:
        try:
            approval = json.load(open(approval_path, encoding="utf-8"))
        except Exception as e:
            print(f"审批文件读取失败：{e}")
            return 2
    ok, why = check_write(actor, action, approval)
    if ok:
        print(f"[PASS] 写权限：{action} 允许（actor={actor}）")
        return 0
    print("[FAIL] 写权限：" + "；".join(why))
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
