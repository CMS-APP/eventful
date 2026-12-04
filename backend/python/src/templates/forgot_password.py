from src.templates.email_copy import COMMON_COPY, FORGOT_PASSWORD_COPY


def forgot_password_template(forgot_password_link: str, language: str = "en") -> str:
    copy = FORGOT_PASSWORD_COPY[language]
    common = COMMON_COPY[language]
    return f"""
<!DOCTYPE html>
<html lang="{language}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>{copy["title"]}</title>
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
    img {{
        -ms-interpolation-mode: bicubic;
        max-width: 100%;
      }}
    .header {{
        padding-bottom: 10px;
        background-color: #0a3b2e;
      }}
    .button {{
        background-color: #fdba17;
        color: #0a3b2e;
        padding: 14px 24px;
        text-decoration: none;
        border-radius: 5px;
        display: inline-block;
        font-weight: 600;
        text-align: center;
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
                <h2 style="color: #0a3b2e; font-weight: 600">
                  {copy["heading"]}
                </h2>
                <p>{common["greeting"]}</p>
                <p>
                  {copy["intro"]}
                </p>

                <p style="color: #333333; line-height: 1.6">
                  {copy["body"]}
                </p>

                <p style="text-align: center; margin: 30px 0">
                  <a href="{forgot_password_link}" class="button">
                    {copy["button"]}
                  </a>
                </p>

                <p style="color: #999999; font-size: 12px; line-height: 1.5">
                  {common["ignore"]}
                </p>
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
        class="footer-link"
        style="color: #ffffff; text-decoration: none; font-weight: 600"
      >
        {common["help"]}
      </a>
    </div>
  </body>
</html>
"""
