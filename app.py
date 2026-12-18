"""MicroStructAI Essentials on Streamlit Community Cloud."""
from legacy.accepted_beta6.research.product import runtime_profile
runtime_profile.configure()

import base64
from datetime import datetime, timezone
from pathlib import Path
import re
import streamlit as st
from streamlit.components.v1 import declare_component

st.set_page_config(page_title="MicroStructAI Essentials", layout="wide",
                   initial_sidebar_state="collapsed")
st.markdown("""<style>
header[data-testid="stHeader"], [data-testid="stDecoration"] {display:none}
[data-testid="stMainBlockContainer"] {padding:0!important; max-width:none!important}
[data-testid="stVerticalBlock"] {gap:0!important}
iframe[title*="essentials"] {display:block;height:100dvh!important;border:none}
</style>""", unsafe_allow_html=True)

essentials = declare_component("essentials", path=str(Path(__file__).parent / "web"))


def compute(request):
    # Keep samples and the guide independent of the first model load.
    import engine
    mode = request["mode"]
    limit = {"cell": 1, "structure": 8, "compare": 8, "movie": 32}[mode] * 1048576
    items = request["files"]
    if not isinstance(items, list) or len(items) != (2 if mode == "compare" else 1):
        raise ValueError("Check the number of files.")
    files = []
    for item in items:
        if not isinstance(item, str) or not item or len(item) > 4 * ((limit + 2) // 3):
            raise ValueError("Choose a nonempty file within the upload limit.")
        raw = base64.b64decode(item, validate=True)
        if len(raw) > limit:
            raise ValueError("File exceeds the upload limit.")
        files.append(raw)
    config = request.get("config", {})
    options = {"polarity": config.get("polarity", "bright")}
    review = config.get("review")
    if review is not None:
        options["review"] = {k: review[k] for k in ("grade", "code", "inspected", "mask", "source")}
        options["review"]["utc"] = datetime.now(timezone.utc).isoformat()
    if not engine.analysis_lock.acquire(timeout=12):
        raise ValueError("Another analysis is running. Please retry in a moment.")
    try:
        return engine.analyse(mode, files, options)
    finally:
        engine.analysis_lock.release()


request = essentials(reply=st.session_state.get("reply"), key="essentials", default=None)
if isinstance(request, dict):
    identifier = request.get("id")
    if "ack" in request and request["ack"] == st.session_state.get("last"):
        if st.session_state.pop("reply", None) is not None:
            st.rerun()
    elif (isinstance(identifier, str) and re.fullmatch(r"[a-f0-9-]{36}", identifier)
          and identifier != st.session_state.get("last")):
        try:
            result = compute(request)
        except ValueError as exc:
            result = {"error": str(exc)[:350]}
        except Exception:
            result = {"error": "Could not read this file. Check its format and dimensions, or try a sample."}
        st.session_state.last = identifier
        st.session_state.reply = {"id": identifier, "result": result}
        st.rerun()
