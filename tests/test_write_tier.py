"""写权限分级的动作/签核测试。"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import write_tier  # noqa: E402


class WriteTierTest(unittest.TestCase):
    def test_append_allowed(self):
        ok, why = write_tier.check_write("window-1", "append")
        self.assertTrue(ok, why)

    def test_edit_rules_needs_approval(self):
        ok, why = write_tier.check_write("window-1", "edit_rules")
        self.assertFalse(ok)

    def test_clear_ledger_needs_approval(self):
        ok, why = write_tier.check_write("window-1", "clear_ledger", {"human_approved": False})
        self.assertFalse(ok)

    def test_approval_allows_edit_rules(self):
        ok, why = write_tier.check_write("window-1", "edit_rules", {
            "human_approved": True, "approved_by": "qqs", "case_id": "case-1",
        })
        self.assertTrue(ok, why)

    def test_approval_missing_fields_rejected(self):
        ok, why = write_tier.check_write("window-1", "revoke_other", {"human_approved": True})
        self.assertFalse(ok)

    def test_unknown_action_rejected(self):
        ok, why = write_tier.check_write("window-1", "rm_rf")
        self.assertFalse(ok)


if __name__ == "__main__":
    unittest.main()
