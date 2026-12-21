"""Bundle PanelPrep AI into a single self-contained HTML file for mobile use."""

import os
import re

ROOT = os.path.dirname(os.path.abspath(__file__))


def read_text(rel_path):
    with open(os.path.join(ROOT, rel_path), "r", encoding="utf-8") as f:
        return f.read()


def strip_module_syntax(js_code):
    # Remove multiline or single-line import statements
    js_code = re.sub(r"^\s*import\s+[\s\S]*?from\s+['\"][^'\"]+['\"];?\s*$", "", js_code, flags=re.MULTILINE)
    # Remove leading 'export ' keywords
    js_code = re.sub(r"^\s*export\s+", "", js_code, flags=re.MULTILINE)
    return js_code.strip()


def main():
    html = read_text("index.html")
    css = read_text("styles.css")
    roles_js = strip_module_syntax(read_text(os.path.join("data", "roles.js")))
    i18n_extra_js = strip_module_syntax(read_text(os.path.join("data", "i18n_extra.js")))
    i18n_extra2_js = strip_module_syntax(read_text(os.path.join("data", "i18n_extra_corp_ias.js")))
    i18n_js = strip_module_syntax(read_text(os.path.join("data", "i18n.js")))
    faces_js = strip_module_syntax(read_text(os.path.join("engine", "faces.js")))
    scorer_js = strip_module_syntax(read_text(os.path.join("engine", "scorer.js")))
    app_js = strip_module_syntax(read_text("app.js"))

    combined_js = "\n\n".join([
        "// === ROLES ===",
        roles_js,
        "// === I18N EXTRA ===",
        i18n_extra_js,
        "// === I18N EXTRA CORP/IAS ===",
        i18n_extra2_js,
        "// === I18N ===",
        i18n_js,
        "// === FACES ===",
        faces_js,
        "// === SCORER ===",
        scorer_js,
        "// === APP ===",
        "(() => {",
        app_js,
        "})();"
    ])

    html = html.replace('<link rel="stylesheet" href="styles.css" />', f"<style>\n{css}\n</style>")
    html = html.replace('<script type="module" src="app.js"></script>', f"<script>\n{combined_js}\n</script>")

    out_path = os.path.join(ROOT, "PanelPrep-AI-Mobile.html")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(html)
    print(f"Built single-file mobile app: {out_path} ({os.path.getsize(out_path)} bytes)")


if __name__ == "__main__":
    main()
