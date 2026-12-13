"""Checks for the provider routes in generate.py. No network, no Codex call.

Run: python test_generate.py   (also passes under python -m pytest)
"""

import contextlib
import io
import json
import os
import shutil
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import generate as g  # noqa: E402

PNG = b"\x89PNG fake"


def run(cfg: dict, api=None, codex=None, key="sk-test"):
    """Run main() on cfg with call_openai/run_codex swapped out. Returns (code, stdout, stderr, codex_calls)."""
    calls = []
    tmp = Path(tempfile.mkdtemp())
    cfg = dict(cfg, out_dir=str(tmp / "out"))
    cfg_path = tmp / "cfg.json"
    cfg_path.write_text(json.dumps(cfg), encoding="utf-8")

    def fake_codex(c):
        calls.append(c)
        return codex(c) if codex else [PNG] * c["n"]

    saved = (g.call_openai, g.run_codex, g.load_env_file, sys.argv, os.environ.pop("OPENAI_API_KEY", None))
    g.call_openai = api or (lambda c, k: [PNG] * c["n"])
    g.run_codex = fake_codex
    g.load_env_file = lambda *a: None  # never touch the real .env
    if key:
        os.environ["OPENAI_API_KEY"] = key
    sys.argv = ["generate.py", "--config", str(cfg_path)]
    out, err = io.StringIO(), io.StringIO()
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            code = g.main()
    finally:
        g.call_openai, g.run_codex, g.load_env_file, sys.argv, old_key = saved
        os.environ.pop("OPENAI_API_KEY", None)
        if old_key is not None:
            os.environ["OPENAI_API_KEY"] = old_key
        shutil.rmtree(tmp, ignore_errors=True)
    return code, out.getvalue(), err.getvalue(), calls


BASE = {"name": "t", "prompt": "a power rack", "size": "1024x1024", "quality": "high"}


def _raise(exc):
    def f(*a):
        raise exc
    return f


def test_auto_credit_429_falls_back_to_codex():
    code, out, err, calls = run(dict(BASE, provider="auto"), api=_raise(g.CreditError("HTTP 429 credit_balance_exhausted")))
    assert code == 0, err
    assert json.loads(out)["provider"] == "codex"
    assert len(calls) == 1 and "falling back to Codex" in err


def test_auto_other_api_error_fails_without_codex():
    code, out, err, calls = run(dict(BASE, provider="auto"), api=_raise(RuntimeError("HTTP 500 from OpenAI")))
    assert code == 4 and not calls and out == ""


def test_auto_api_success_reports_api():
    code, out, err, calls = run(dict(BASE, provider="auto"))
    assert code == 0 and json.loads(out)["provider"] == "api" and not calls


def test_api_missing_key_returns_3():
    code, out, err, calls = run(dict(BASE, provider="api"), key=None)
    assert code == 3 and not calls


def test_codex_edit_fails_without_calling_codex():
    img = Path(tempfile.mkdtemp()) / "photo.jpg"
    img.write_bytes(b"jpg")
    real_run = g.run_codex
    saved_which = g.shutil.which
    g.shutil.which = _raise(AssertionError("codex must not be looked up for an edit"))
    try:
        cfg = g.validate_config({"name": "e", "edit": "cutout", "image": str(img), "provider": "codex"})
        try:
            real_run(cfg)
            raise AssertionError("edit on the codex route should fail")
        except RuntimeError as e:
            assert "need the OpenAI API" in str(e)
    finally:
        g.shutil.which = saved_which
        shutil.rmtree(img.parent, ignore_errors=True)


def test_bad_provider_rejected():
    try:
        g.validate_config(dict(BASE, provider="fal"))
        raise AssertionError("bad provider accepted")
    except ValueError:
        pass


def test_find_codex_png_by_session_id():
    root = Path(tempfile.mkdtemp())
    sid = "01a27074-b426-7952-9599-97ed8e7229e5"
    other = root / "01a27074-0000-0000-0000-000000000000"
    other.mkdir()
    (other / "newer.png").write_bytes(b"WRONG")  # another run's picture must never be picked
    (root / sid).mkdir()
    (root / sid / "ig_1.png").write_bytes(b"RIGHT")
    output = "rmcp::junk " + "x" * 1000 + f"\nsession id: {sid}\ncodex\nsaved"
    assert g.find_codex_png(output, root) == b"RIGHT"

    for bad in ("no header at all", "session id: 01a27074-dead-beef-0000-000000000000"):
        try:
            g.find_codex_png(bad + "\nrmcp::" + "y" * 500, root)
            raise AssertionError("missing picture should raise")
        except RuntimeError as e:
            assert "rmcp::" not in str(e) and "Codex made no picture" in str(e)
    shutil.rmtree(root, ignore_errors=True)


if __name__ == "__main__":
    tests = [f for n, f in sorted(globals().items()) if n.startswith("test_")]
    for t in tests:
        t()
        print("ok", t.__name__)
    print(f"{len(tests)} passed")
