"""jury_gate 的隔离/票数/规则改动断言测试。"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import jury_gate  # noqa: E402


def case(**overrides):
    base = {
        "id": "case-1",
        "proposer": "window-46c0f0b0",
        "proposer_subagents": ["sub-proposer-1"],
        "jurors": [
            {"session_id": "sub-juror-1", "vote": "uphold"},
            {"session_id": "sub-juror-2", "vote": "uphold"},
            {"session_id": "sub-juror-3", "vote": "dismiss"},
        ],
        "major": False,
        "rule_change": False,
        "human_approved": False,
    }
    base.update(overrides)
    return base


class JuryGateTest(unittest.TestCase):
    def test_valid_3_juror_case(self):
        self.assertTrue(jury_gate.check_case(case())[0])

    def test_proposer_on_jury_rejected(self):
        c = case(jurors=[
            {"session_id": "window-46c0f0b0", "vote": "uphold"},
            {"session_id": "sub-juror-2", "vote": "uphold"},
            {"session_id": "sub-juror-3", "vote": "dismiss"},
        ])
        self.assertFalse(jury_gate.check_case(c)[0])

    def test_proposer_subagent_on_jury_rejected(self):
        c = case(jurors=[
            {"session_id": "sub-proposer-1", "vote": "uphold"},
            {"session_id": "sub-juror-2", "vote": "uphold"},
            {"session_id": "sub-juror-3", "vote": "dismiss"},
        ])
        self.assertFalse(jury_gate.check_case(c)[0])

    def test_duplicate_juror_rejected(self):
        c = case(jurors=[
            {"session_id": "sub-juror-1", "vote": "uphold"},
            {"session_id": "sub-juror-1", "vote": "uphold"},
            {"session_id": "sub-juror-3", "vote": "dismiss"},
        ])
        self.assertFalse(jury_gate.check_case(c)[0])

    def test_major_needs_five(self):
        c = case(major=True)
        self.assertFalse(jury_gate.check_case(c)[0])

    def test_rule_change_needs_human_and_seven(self):
        c = case(rule_change=True, human_approved=False)
        self.assertFalse(jury_gate.check_case(c)[0])
        c = case(rule_change=True, human_approved=True, jurors=[
            {"session_id": f"sub-juror-{i}", "vote": "uphold"} for i in range(1, 8)
        ])
        self.assertTrue(jury_gate.check_case(c)[0])

    def test_tie_rejected(self):
        c = case(jurors=[
            {"session_id": "sub-juror-1", "vote": "uphold"},
            {"session_id": "sub-juror-2", "vote": "dismiss"},
            {"session_id": "sub-juror-3", "vote": "dismiss"},
        ])
        self.assertFalse(jury_gate.check_case(c)[0])


if __name__ == "__main__":
    unittest.main()
