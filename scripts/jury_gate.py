#!/usr/bin/env python3
"""陪审隔离检查：把“独立陪审”从口头约定变成一条可复核的断言。

用法：
    python scripts/jury_gate.py governance/<id>/verdict.json

最小 verdict.json：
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

规则：
- 陪审至少 3 名；major=true 至少 5 名；
- 陪审 session_id 不重复，且不能等于提案窗口或其子代理；
- 多数票（uphold 多于 dismiss）才通过；票数相同拒绝；
- 规则改动必须至少 7 名、uphold >=5，且 human_approved=true；
- 缺字段/票型不合法一律拒绝，不猜。
"""
import json
import sys


def check_case(case) -> tuple[bool, list[str]]:
    why = []
    if not isinstance(case, dict):
        return False, ["顶层不是对象"]
    proposer = str(case.get("proposer", "")).strip()
    if not proposer:
        why.append("缺 proposer")
    jurors = case.get("jurors")
    if not isinstance(jurors, list) or not jurors:
        return False, why + ["缺 jurors 列表"]

    ids = []
    uphold = dismiss = 0
    for i, j in enumerate(jurors, 1):
        if not isinstance(j, dict):
            why.append(f"juror {i} 不是对象")
            continue
        sid = str(j.get("session_id", "")).strip()
        vote = str(j.get("vote", "")).strip()
        if not sid:
            why.append(f"juror {i} 缺 session_id")
        ids.append(sid)
        if vote == "uphold":
            uphold += 1
        elif vote == "dismiss":
            dismiss += 1
        else:
            why.append(f"juror {i} vote 必须是 uphold/dismiss")

    if len(ids) != len(set(ids)):
        why.append("陪审 session_id 重复")
    if proposer and proposer in ids:
        why.append("提案窗口出现在陪审里")
    subs = case.get("proposer_subagents") or []
    if not isinstance(subs, list):
        why.append("proposer_subagents 不是列表")
    else:
        overlap = sorted(set(map(str, subs)) & set(ids))
        if overlap:
            why.append("提案方子代理出现在陪审里：" + ", ".join(overlap))

    major = case.get("major") is True
    rule_change = case.get("rule_change") is True
    need = 7 if rule_change else (5 if major else 3)
    if len(ids) < need:
        why.append(f"陪审人数不足：需要 {need}，实际 {len(ids)}")
    if rule_change and case.get("human_approved") is not True:
        why.append("规则改动缺 human_approved=true")
    if uphold <= dismiss:
        why.append(f"未形成多数：uphold {uphold} / dismiss {dismiss}")
    if rule_change and uphold < 5:
        why.append(f"规则改动需至少 5 票 uphold，实际 {uphold}")

    return (not why), why


def main() -> int:
    if len(sys.argv) != 2:
        print(__doc__)
        return 1
    try:
        case = json.load(open(sys.argv[1], encoding="utf-8"))
    except Exception as e:
        print(f"读取失败：{e}")
        return 2
    ok, why = check_case(case)
    if ok:
        print("[PASS] 陪审隔离：人数/投票/隔离/规则改动审批均通过")
        return 0
    print("[FAIL] 陪审隔离：")
    for w in why:
        print(" - " + w)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
