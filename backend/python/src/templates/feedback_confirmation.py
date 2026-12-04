from src.templates.email_copy import COMMON_COPY, FEEDBACK_CONFIRMATION_COPY


def _get_first_name(name: str | None, username: str | None) -> str | None:
    if name and name.strip():
        return name.strip().split()[0]
    if username and username.strip():
        return username.strip()
    return None


def _greeting(first_name: str | None, language: str) -> str:
    common = COMMON_COPY[language]
    if name := first_name or common["fallback_name"]:
        return common["hi"].format(name=name)
    return common["hi"].replace(" {name}", "")


def _is_bug_report(type_: str | None) -> bool:
    return "bug" in (type_ or "").lower()


def _copy_for(type_: str | None, language: str) -> dict:
    copies = FEEDBACK_CONFIRMATION_COPY[language]
    return copies["bug"] if _is_bug_report(type_) else copies["feature"]


def feedback_confirmation_email_template(feedback_data: dict, language: str = "en") -> str:
    type_ = feedback_data.get("type")
    name = feedback_data.get("name")
    username = feedback_data.get("username")
    first_name = _get_first_name(name, username)
    copy = _copy_for(type_, language)
    common = COMMON_COPY[language]
    greeting = _greeting(first_name, language)
    body_html = "\n".join(f"<p>{paragraph}</p>" for paragraph in copy["body_paragraphs"])

    return f"""
<!DOCTYPE html>
<html lang="{language}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{copy["heading"]} - Eventful</title>
    <style>
    body, html {{
      font-family: "Poppins", sans-serif;
      font-size: 16px;
      color: #333;
      margin: 0;
      padding: 0;
      height: 100%;
      display: flex;
      flex-direction: column;
    }}
    .header {{
      padding-bottom: 10px;
      background-color: #0a3b2e;
    }}
    .content {{
      background-color: #ffffff;
      padding: 40px;
      text-align: left;
      flex-grow: 1;
    }}
    .footer {{
      padding: 20px;
      background-color: #6e9975;
      color: #ffffff;
      font-size: 12px;
      text-align: center;
    }}
    </style>
  </head>
  <body style="background: #e3e3e3">
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center" class="header" style="padding: 15px 0">
          <h1 style="color: #ffffff; margin: 0; font-weight: 600">Eventful</h1>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center" style="padding: 40px 20px">
          <table
            class="content"
            width="600"
            cellpadding="0"
            cellspacing="0"
            style="
              background-color: #ffffff;
              border-radius: 12px;
              box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
            "
          >
            <tr>
              <td style="text-align: left">
                <h2 style="color: #0a3b2e; font-weight: 600">{copy["heading"]}</h2>
                <p>{greeting}</p>
                {body_html}
                <p>{common["sign_off"]}</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <div class="footer">
      {common["copyright"]}<br />
      <a
        href="https://www.eventfulapp.com"
        style="color: #ffffff; text-decoration: none; font-weight: 600"
      >
        {common["help"]}
      </a>
    </div>
  </body>
</html>
"""


def feedback_confirmation_email_subject(type_: str | None, language: str = "en") -> str:
    return _copy_for(type_, language)["subject"]
