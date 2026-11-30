# UI interaction inventory

Discovered by rendering every page of the web app (anonymous, worker, supervisor, admin) and the phone app (web build; anonymous, worker, supervisor) and reading the accessibility tree. Native `<select>` options are counted as part of their select, not separately. Repeated rows are listed once per occurrence. Generated from `UI_FUNCTIONAL_TEST_RESULTS.json`.

Total: **686** controls · PASS 335 · FAIL 0 · NOT TESTED 351.

| ID | App | Role | Page | Element | Label | # | Result | Evidence |
|---|---|---|---|---|---|---|---|---|
| UI-0001 | web | anonymous | /login | textbox | Email | 1 | PASS | web flow tests |
| UI-0002 | web | anonymous | /login | textbox | Password | 1 | PASS | web flow tests |
| UI-0003 | web | anonymous | /login | button | Sign in | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0004 | web | anonymous | /login | link | Create an account | 1 | PASS | navigated: 200 -> /signup |
| UI-0005 | web | anonymous | /signup | textbox | Full name | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0006 | web | anonymous | /signup | textbox | Email | 1 | PASS | web flow tests |
| UI-0007 | web | anonymous | /signup | textbox | Password | 1 | PASS | web flow tests |
| UI-0008 | web | anonymous | /signup | combobox | Language for voice input | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0009 | web | anonymous | /signup | button | Create account | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0010 | web | anonymous | /signup | link | Sign in | 1 | PASS | navigated: 200 -> /login |
| UI-0011 | web | anonymous | /privacy | link | Back to ASHA Scribe | 1 | PASS | navigated: 200 -> /login |
| UI-0012 | web | worker | /dashboard | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0013 | web | worker | /dashboard | link | Home | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0014 | web | worker | /dashboard | link | Record | 1 | PASS | navigated: 200 -> /visits/new |
| UI-0015 | web | worker | /dashboard | link | Visits | 1 | PASS | navigated: 200 -> /visits |
| UI-0016 | web | worker | /dashboard | link | Follow-ups | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0017 | web | worker | /dashboard | link | Today | 1 | PASS | navigated: 200 -> /summary |
| UI-0018 | web | worker | /dashboard | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0019 | web | worker | /dashboard | link | Record a visit | 1 | PASS | navigated: 200 -> /visits/new |
| UI-0020 | web | worker | /dashboard | link | Visits today 5 | 1 | PASS | navigated: 200 -> /summary |
| UI-0021 | web | worker | /dashboard | link | Follow-ups to do 31 | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0022 | web | worker | /dashboard | link | Overdue 5 | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0023 | web | worker | /dashboard | link | All visits 20 0 tasks done today | 1 | PASS | navigated: 200 -> /visits |
| UI-0024 | web | worker | /dashboard | link | Anita (synthetic) | 1 | PASS | navigated: 200 -> /visits/ec03a409-8dd3-48d9-85aa-28bb7cf59452 |
| UI-0025 | web | worker | /dashboard | button | Mark done | 1 | PASS | web flow tests |
| UI-0026 | web | worker | /dashboard | link | Baby of Pooja (synthetic) | 1 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0027 | web | worker | /dashboard | button | Mark done | 2 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0028 | web | worker | /dashboard | link | Baby of Pooja (synthetic) | 2 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0029 | web | worker | /dashboard | button | Mark done | 3 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0030 | web | worker | /dashboard | link | Meena (synthetic) | 1 | PASS | navigated: 200 -> /visits/5415639a-2bc6-49c6-9ade-fae8089997d6 |
| UI-0031 | web | worker | /dashboard | button | Mark done | 4 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0032 | web | worker | /dashboard | link | Meena (synthetic) | 2 | PASS | navigated: 200 -> /visits/4276aa8c-d0ef-4e27-b2c1-eaa5767c530d |
| UI-0033 | web | worker | /dashboard | button | Mark done | 5 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0034 | web | worker | /dashboard | link | All follow-ups | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0035 | web | worker | /dashboard | link | Lakshmi (synthetic) | 1 | PASS | navigated: 200 -> /visits/c643dd22-8558-402b-8909-a05bc2739567 |
| UI-0036 | web | worker | /dashboard | button | Mark done | 6 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0037 | web | worker | /dashboard | link | Lakshmi | 1 | PASS | navigated: 200 -> /visits/46284f65-8c4c-456a-8ee0-d5d31e930def |
| UI-0038 | web | worker | /dashboard | button | Mark done | 7 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0039 | web | worker | /dashboard | link | Lakshmi | 2 | PASS | navigated: 200 -> /visits/9ccb6496-f811-413b-9c52-228b5866f360 |
| UI-0040 | web | worker | /dashboard | button | Mark done | 8 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0041 | web | worker | /dashboard | link | Lakshmi | 3 | PASS | navigated: 200 -> /visits/99bd5a5e-f557-4abf-8013-1f85cd9e47ad |
| UI-0042 | web | worker | /dashboard | button | Mark done | 9 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0043 | web | worker | /dashboard | link | Lakshmi | 4 | PASS | navigated: 200 -> /visits/438999ff-cefd-4e14-bffb-dfbdb3ad4a14 |
| UI-0044 | web | worker | /dashboard | button | Mark done | 10 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0045 | web | worker | /dashboard | link | Lakshmi | 5 | PASS | navigated: 200 -> /visits/88a94b55-8d2e-4474-b83f-1f0cfe393b9a |
| UI-0046 | web | worker | /dashboard | button | Mark done | 11 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0047 | web | worker | /dashboard | link | Lakshmi | 6 | PASS | navigated: 200 -> /visits/69574f90-1d59-470d-8c67-bf5c02f202a5 |
| UI-0048 | web | worker | /dashboard | button | Mark done | 12 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0049 | web | worker | /dashboard | link | Lakshmi | 7 | PASS | navigated: 200 -> /visits/f7d03fd1-3b69-4ce7-abea-678b1267307d |
| UI-0050 | web | worker | /dashboard | button | Mark done | 13 | NOT TESTED | repeat of UI-0028 (same component; this occurrence not exercised) |
| UI-0051 | web | worker | /dashboard | link | Meena (synthetic) Monday, 30 November 2026 · Antenatal (pregnancy) 1 o | 1 | PASS | navigated: 200 -> /visits/8b329d98-b754-4af8-946f-77d81f44829d |
| UI-0052 | web | worker | /dashboard | link | Meena (synthetic) Monday, 30 November 2026 · Antenatal (pregnancy) 1 o | 2 | PASS | navigated: 200 -> /visits/c918cfeb-e2a5-4f91-bef1-e79ce114c3cd |
| UI-0053 | web | worker | /dashboard | link | Race (synthetic) Monday, 30 November 2026 · General household visit 1  | 1 | PASS | navigated: 200 -> /visits/45eab555-99d7-41dc-991c-a2ac385e6585 |
| UI-0054 | web | worker | /dashboard | link | <img src=x onerror=alert(1)> (synthetic) Monday, 30 November 2026 · Ge | 1 | PASS | navigated: 200 -> /visits/2688e8a4-bb42-43fd-8463-946c92d37bc0 |
| UI-0055 | web | worker | /dashboard | link | Lakshmi Monday, 30 November 2026 · Antenatal (pregnancy) 2 open | 1 | PASS | navigated: 200 -> /visits/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0056 | web | worker | /visits | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0057 | web | worker | /visits | link | Home | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0058 | web | worker | /visits | link | Record | 1 | PASS | navigated: 200 -> /visits/new |
| UI-0059 | web | worker | /visits | link | Visits | 1 | PASS | navigated: 200 -> /visits |
| UI-0060 | web | worker | /visits | link | Follow-ups | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0061 | web | worker | /visits | link | Today | 1 | PASS | navigated: 200 -> /summary |
| UI-0062 | web | worker | /visits | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0063 | web | worker | /visits | link | Record a visit | 1 | PASS | navigated: 200 -> /visits/new |
| UI-0064 | web | worker | /visits | textbox | Search | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0065 | web | worker | /visits | textbox | From | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0066 | web | worker | /visits | textbox | To | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0067 | web | worker | /visits | combobox | Type | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0068 | web | worker | /visits | combobox | Follow-ups | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0069 | web | worker | /visits | button | Apply | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0070 | web | worker | /visits | link | Meena (synthetic) Monday, 30 November 2026 · Antenatal (pregnancy) 1 o | 1 | PASS | navigated: 200 -> /visits/8b329d98-b754-4af8-946f-77d81f44829d |
| UI-0071 | web | worker | /visits | link | Meena (synthetic) Monday, 30 November 2026 · Antenatal (pregnancy) 1 o | 2 | PASS | navigated: 200 -> /visits/c918cfeb-e2a5-4f91-bef1-e79ce114c3cd |
| UI-0072 | web | worker | /visits | link | Race (synthetic) Monday, 30 November 2026 · General household visit 1  | 1 | PASS | navigated: 200 -> /visits/45eab555-99d7-41dc-991c-a2ac385e6585 |
| UI-0073 | web | worker | /visits | link | <img src=x onerror=alert(1)> (synthetic) Monday, 30 November 2026 · Ge | 1 | PASS | navigated: 200 -> /visits/2688e8a4-bb42-43fd-8463-946c92d37bc0 |
| UI-0074 | web | worker | /visits | link | Lakshmi Monday, 30 November 2026 · Antenatal (pregnancy) 2 open follow | 1 | PASS | navigated: 200 -> /visits/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0075 | web | worker | /visits | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open follow | 1 | PASS | navigated: 200 -> /visits/27836ece-4902-455e-9212-81bdaea397b9 |
| UI-0076 | web | worker | /visits | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open follow | 2 | PASS | navigated: 200 -> /visits/6b0e9cbe-5601-47ee-ab49-0b68223fca55 |
| UI-0077 | web | worker | /visits | link | Meena (synthetic) Friday, 27 November 2026 · Antenatal (pregnancy) 1 o | 1 | PASS | navigated: 200 -> /visits/4276aa8c-d0ef-4e27-b2c1-eaa5767c530d |
| UI-0078 | web | worker | /visits | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open follow | 3 | PASS | navigated: 200 -> /visits/7d184d4c-3456-4d1a-8024-d262ca3cd775 |
| UI-0079 | web | worker | /visits | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open follow | 4 | PASS | navigated: 200 -> /visits/f7d03fd1-3b69-4ce7-abea-678b1267307d |
| UI-0080 | web | worker | /visits | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open follow | 5 | PASS | navigated: 200 -> /visits/69574f90-1d59-470d-8c67-bf5c02f202a5 |
| UI-0081 | web | worker | /visits | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open follow | 6 | PASS | navigated: 200 -> /visits/88a94b55-8d2e-4474-b83f-1f0cfe393b9a |
| UI-0082 | web | worker | /visits | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open follow | 7 | PASS | navigated: 200 -> /visits/438999ff-cefd-4e14-bffb-dfbdb3ad4a14 |
| UI-0083 | web | worker | /visits | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open follow | 8 | PASS | navigated: 200 -> /visits/99bd5a5e-f557-4abf-8013-1f85cd9e47ad |
| UI-0084 | web | worker | /visits | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open follow | 9 | PASS | navigated: 200 -> /visits/9ccb6496-f811-413b-9c52-228b5866f360 |
| UI-0085 | web | worker | /visits | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open follow | 10 | PASS | navigated: 200 -> /visits/46284f65-8c4c-456a-8ee0-d5d31e930def |
| UI-0086 | web | worker | /visits | link | Meena (synthetic) Friday, 27 November 2026 · Antenatal (pregnancy) 1 o | 2 | PASS | navigated: 200 -> /visits/5415639a-2bc6-49c6-9ade-fae8089997d6 |
| UI-0087 | web | worker | /visits | link | Lakshmi (synthetic) Friday, 27 November 2026 · Antenatal (pregnancy) 1 | 1 | PASS | navigated: 200 -> /visits/c643dd22-8558-402b-8909-a05bc2739567 |
| UI-0088 | web | worker | /visits | link | Baby of Pooja (synthetic) Tuesday, 24 November 2026 · Immunisation 2 o | 1 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0089 | web | worker | /visits | link | Anita (synthetic) Saturday, 21 November 2026 · Postnatal (after delive | 1 | PASS | navigated: 200 -> /visits/ec03a409-8dd3-48d9-85aa-28bb7cf59452 |
| UI-0090 | web | worker | /visits/new | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0091 | web | worker | /visits/new | link | Home | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0092 | web | worker | /visits/new | link | Record | 1 | PASS | navigated: 200 -> /visits/new |
| UI-0093 | web | worker | /visits/new | link | Visits | 1 | PASS | navigated: 200 -> /visits |
| UI-0094 | web | worker | /visits/new | link | Follow-ups | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0095 | web | worker | /visits/new | link | Today | 1 | PASS | navigated: 200 -> /summary |
| UI-0096 | web | worker | /visits/new | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0097 | web | worker | /visits/new | combobox | Language you will speak | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0098 | web | worker | /visits/new | button | Start recording | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0099 | web | worker | /visits/new | textbox | Visit description | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0100 | web | worker | /visits/new | button | Fill in the example (synthetic) | 1 | PASS | web flow tests |
| UI-0101 | web | worker | /visits/new | button | Continue to review | 1 | PASS | web flow tests |
| UI-0102 | web | worker | /visits/{id} | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0103 | web | worker | /visits/{id} | link | Home | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0104 | web | worker | /visits/{id} | link | Record | 1 | PASS | navigated: 200 -> /visits/new |
| UI-0105 | web | worker | /visits/{id} | link | Visits | 1 | PASS | navigated: 200 -> /visits |
| UI-0106 | web | worker | /visits/{id} | link | Follow-ups | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0107 | web | worker | /visits/{id} | link | Today | 1 | PASS | navigated: 200 -> /summary |
| UI-0108 | web | worker | /visits/{id} | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0109 | web | worker | /visits/{id} | link | All visits | 1 | PASS | navigated: 200 -> /visits |
| UI-0110 | web | worker | /visits/{id} | button | Mark done | 1 | PASS | web flow tests |
| UI-0111 | web | worker | /visits/{id} | button | Add follow-up | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0112 | web | worker | /visits/{id} | link | Edit visit | 1 | PASS | navigated: 200 -> /visits/8b329d98-b754-4af8-946f-77d81f44829d/edit |
| UI-0113 | web | worker | /visits/{id} | button | Delete visit | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0114 | web | worker | /visits/{id}/edit | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0115 | web | worker | /visits/{id}/edit | link | Home | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0116 | web | worker | /visits/{id}/edit | link | Record | 1 | PASS | navigated: 200 -> /visits/new |
| UI-0117 | web | worker | /visits/{id}/edit | link | Visits | 1 | PASS | navigated: 200 -> /visits |
| UI-0118 | web | worker | /visits/{id}/edit | link | Follow-ups | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0119 | web | worker | /visits/{id}/edit | link | Today | 1 | PASS | navigated: 200 -> /summary |
| UI-0120 | web | worker | /visits/{id}/edit | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0121 | web | worker | /visits/{id}/edit | textbox | Patient name | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0122 | web | worker | /visits/{id}/edit | textbox | Visit date | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0123 | web | worker | /visits/{id}/edit | combobox | Type of visit | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0124 | web | worker | /visits/{id}/edit | textbox | What (item 1) | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0125 | web | worker | /visits/{id}/edit | textbox | Detail | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0126 | web | worker | /visits/{id}/edit | checkbox | Confirmed by me | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0127 | web | worker | /visits/{id}/edit | button | Remove item 1 | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0128 | web | worker | /visits/{id}/edit | button | Add information | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0129 | web | worker | /visits/{id}/edit | textbox | Visit notes | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0130 | web | worker | /visits/{id}/edit | button | Cancel | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0131 | web | worker | /visits/{id}/edit | button | Save changes | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0132 | web | worker | /follow-ups | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0133 | web | worker | /follow-ups | link | Home | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0134 | web | worker | /follow-ups | link | Record | 1 | PASS | navigated: 200 -> /visits/new |
| UI-0135 | web | worker | /follow-ups | link | Visits | 1 | PASS | navigated: 200 -> /visits |
| UI-0136 | web | worker | /follow-ups | link | Follow-ups | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0137 | web | worker | /follow-ups | link | Today | 1 | PASS | navigated: 200 -> /summary |
| UI-0138 | web | worker | /follow-ups | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0139 | web | worker | /follow-ups | link | To do | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0140 | web | worker | /follow-ups | link | Overdue | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0141 | web | worker | /follow-ups | link | Done | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0142 | web | worker | /follow-ups | link | All | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0143 | web | worker | /follow-ups | link | Anita (synthetic) | 1 | PASS | navigated: 200 -> /visits/ec03a409-8dd3-48d9-85aa-28bb7cf59452 |
| UI-0144 | web | worker | /follow-ups | button | Mark done | 1 | PASS | web flow tests |
| UI-0145 | web | worker | /follow-ups | link | Baby of Pooja (synthetic) | 1 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0146 | web | worker | /follow-ups | button | Mark done | 2 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0147 | web | worker | /follow-ups | link | Baby of Pooja (synthetic) | 2 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0148 | web | worker | /follow-ups | button | Mark done | 3 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0149 | web | worker | /follow-ups | link | Meena (synthetic) | 1 | PASS | navigated: 200 -> /visits/4276aa8c-d0ef-4e27-b2c1-eaa5767c530d |
| UI-0150 | web | worker | /follow-ups | button | Mark done | 4 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0151 | web | worker | /follow-ups | link | Meena (synthetic) | 2 | PASS | navigated: 200 -> /visits/5415639a-2bc6-49c6-9ade-fae8089997d6 |
| UI-0152 | web | worker | /follow-ups | button | Mark done | 5 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0153 | web | worker | /follow-ups | link | Lakshmi | 1 | PASS | navigated: 200 -> /visits/27836ece-4902-455e-9212-81bdaea397b9 |
| UI-0154 | web | worker | /follow-ups | button | Mark done | 6 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0155 | web | worker | /follow-ups | link | Lakshmi | 2 | PASS | navigated: 200 -> /visits/6b0e9cbe-5601-47ee-ab49-0b68223fca55 |
| UI-0156 | web | worker | /follow-ups | button | Mark done | 7 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0157 | web | worker | /follow-ups | link | Lakshmi | 3 | PASS | navigated: 200 -> /visits/7d184d4c-3456-4d1a-8024-d262ca3cd775 |
| UI-0158 | web | worker | /follow-ups | button | Mark done | 8 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0159 | web | worker | /follow-ups | link | Lakshmi | 4 | PASS | navigated: 200 -> /visits/f7d03fd1-3b69-4ce7-abea-678b1267307d |
| UI-0160 | web | worker | /follow-ups | button | Mark done | 9 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0161 | web | worker | /follow-ups | link | Lakshmi | 5 | PASS | navigated: 200 -> /visits/69574f90-1d59-470d-8c67-bf5c02f202a5 |
| UI-0162 | web | worker | /follow-ups | button | Mark done | 10 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0163 | web | worker | /follow-ups | link | Lakshmi | 6 | PASS | navigated: 200 -> /visits/88a94b55-8d2e-4474-b83f-1f0cfe393b9a |
| UI-0164 | web | worker | /follow-ups | button | Mark done | 11 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0165 | web | worker | /follow-ups | link | Lakshmi | 7 | PASS | navigated: 200 -> /visits/438999ff-cefd-4e14-bffb-dfbdb3ad4a14 |
| UI-0166 | web | worker | /follow-ups | button | Mark done | 12 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0167 | web | worker | /follow-ups | link | Lakshmi | 8 | PASS | navigated: 200 -> /visits/99bd5a5e-f557-4abf-8013-1f85cd9e47ad |
| UI-0168 | web | worker | /follow-ups | button | Mark done | 13 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0169 | web | worker | /follow-ups | link | Lakshmi | 9 | PASS | navigated: 200 -> /visits/9ccb6496-f811-413b-9c52-228b5866f360 |
| UI-0170 | web | worker | /follow-ups | button | Mark done | 14 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0171 | web | worker | /follow-ups | link | Lakshmi | 10 | PASS | navigated: 200 -> /visits/46284f65-8c4c-456a-8ee0-d5d31e930def |
| UI-0172 | web | worker | /follow-ups | button | Mark done | 15 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0173 | web | worker | /follow-ups | link | Lakshmi (synthetic) | 1 | PASS | navigated: 200 -> /visits/c643dd22-8558-402b-8909-a05bc2739567 |
| UI-0174 | web | worker | /follow-ups | button | Mark done | 16 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0175 | web | worker | /follow-ups | link | Meena (synthetic) | 3 | PASS | navigated: 200 -> /visits/8b329d98-b754-4af8-946f-77d81f44829d |
| UI-0176 | web | worker | /follow-ups | button | Mark done | 17 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0177 | web | worker | /follow-ups | link | Meena (synthetic) | 4 | PASS | navigated: 200 -> /visits/c918cfeb-e2a5-4f91-bef1-e79ce114c3cd |
| UI-0178 | web | worker | /follow-ups | button | Mark done | 18 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0179 | web | worker | /follow-ups | link | Race (synthetic) | 1 | PASS | navigated: 200 -> /visits/45eab555-99d7-41dc-991c-a2ac385e6585 |
| UI-0180 | web | worker | /follow-ups | button | Mark done | 19 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0181 | web | worker | /follow-ups | link | Lakshmi | 11 | PASS | navigated: 200 -> /visits/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0182 | web | worker | /follow-ups | button | Mark done | 20 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0183 | web | worker | /follow-ups | link | Lakshmi | 12 | PASS | navigated: 200 -> /visits/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0184 | web | worker | /follow-ups | button | Mark done | 21 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0185 | web | worker | /follow-ups | link | Lakshmi | 13 | PASS | navigated: 200 -> /visits/27836ece-4902-455e-9212-81bdaea397b9 |
| UI-0186 | web | worker | /follow-ups | button | Mark done | 22 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0187 | web | worker | /follow-ups | link | Lakshmi | 14 | PASS | navigated: 200 -> /visits/6b0e9cbe-5601-47ee-ab49-0b68223fca55 |
| UI-0188 | web | worker | /follow-ups | button | Mark done | 23 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0189 | web | worker | /follow-ups | link | Lakshmi | 15 | PASS | navigated: 200 -> /visits/7d184d4c-3456-4d1a-8024-d262ca3cd775 |
| UI-0190 | web | worker | /follow-ups | button | Mark done | 24 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0191 | web | worker | /follow-ups | link | Lakshmi | 16 | PASS | navigated: 200 -> /visits/f7d03fd1-3b69-4ce7-abea-678b1267307d |
| UI-0192 | web | worker | /follow-ups | button | Mark done | 25 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0193 | web | worker | /follow-ups | link | Lakshmi | 17 | PASS | navigated: 200 -> /visits/69574f90-1d59-470d-8c67-bf5c02f202a5 |
| UI-0194 | web | worker | /follow-ups | button | Mark done | 26 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0195 | web | worker | /follow-ups | link | Lakshmi | 18 | PASS | navigated: 200 -> /visits/88a94b55-8d2e-4474-b83f-1f0cfe393b9a |
| UI-0196 | web | worker | /follow-ups | button | Mark done | 27 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0197 | web | worker | /follow-ups | link | Lakshmi | 19 | PASS | navigated: 200 -> /visits/438999ff-cefd-4e14-bffb-dfbdb3ad4a14 |
| UI-0198 | web | worker | /follow-ups | button | Mark done | 28 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0199 | web | worker | /follow-ups | link | Lakshmi | 20 | PASS | navigated: 200 -> /visits/99bd5a5e-f557-4abf-8013-1f85cd9e47ad |
| UI-0200 | web | worker | /follow-ups | button | Mark done | 29 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0201 | web | worker | /follow-ups | link | Lakshmi | 21 | PASS | navigated: 200 -> /visits/9ccb6496-f811-413b-9c52-228b5866f360 |
| UI-0202 | web | worker | /follow-ups | button | Mark done | 30 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0203 | web | worker | /follow-ups | link | Lakshmi | 22 | PASS | navigated: 200 -> /visits/46284f65-8c4c-456a-8ee0-d5d31e930def |
| UI-0204 | web | worker | /follow-ups | button | Mark done | 31 | NOT TESTED | repeat of UI-0166 (same component; this occurrence not exercised) |
| UI-0205 | web | worker | /summary | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0206 | web | worker | /summary | link | Home | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0207 | web | worker | /summary | link | Record | 1 | PASS | navigated: 200 -> /visits/new |
| UI-0208 | web | worker | /summary | link | Visits | 1 | PASS | navigated: 200 -> /visits |
| UI-0209 | web | worker | /summary | link | Follow-ups | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0210 | web | worker | /summary | link | Today | 1 | PASS | navigated: 200 -> /summary |
| UI-0211 | web | worker | /summary | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0212 | web | worker | /summary | textbox | Show another day | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0213 | web | worker | /summary | button | Show | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0214 | web | worker | /summary | link | ← Previous day | 1 | PASS | navigated: 200 -> /summary |
| UI-0215 | web | worker | /summary | link | Still to do (now) 31 | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0216 | web | worker | /summary | link | Overdue (now) 5 | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0217 | web | worker | /summary | link | Lakshmi Antenatal (pregnancy) | 1 | PASS | navigated: 200 -> /visits/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0218 | web | worker | /summary | link | <img src=x onerror=alert(1)> (synthetic) General household visit | 1 | PASS | navigated: 200 -> /visits/2688e8a4-bb42-43fd-8463-946c92d37bc0 |
| UI-0219 | web | worker | /summary | link | Race (synthetic) General household visit | 1 | PASS | navigated: 200 -> /visits/45eab555-99d7-41dc-991c-a2ac385e6585 |
| UI-0220 | web | worker | /summary | link | Meena (synthetic) Antenatal (pregnancy) | 1 | PASS | navigated: 200 -> /visits/c918cfeb-e2a5-4f91-bef1-e79ce114c3cd |
| UI-0221 | web | worker | /summary | link | Meena (synthetic) Antenatal (pregnancy) | 2 | PASS | navigated: 200 -> /visits/8b329d98-b754-4af8-946f-77d81f44829d |
| UI-0222 | web | worker | /summary | link | Anita (synthetic) | 1 | PASS | navigated: 200 -> /visits/ec03a409-8dd3-48d9-85aa-28bb7cf59452 |
| UI-0223 | web | worker | /summary | button | Mark done | 1 | PASS | web flow tests |
| UI-0224 | web | worker | /summary | link | Baby of Pooja (synthetic) | 1 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0225 | web | worker | /summary | button | Mark done | 2 | NOT TESTED | repeat of UI-0245 (same component; this occurrence not exercised) |
| UI-0226 | web | worker | /summary | link | Baby of Pooja (synthetic) | 2 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0227 | web | worker | /summary | button | Mark done | 3 | NOT TESTED | repeat of UI-0245 (same component; this occurrence not exercised) |
| UI-0228 | web | worker | /summary | link | Meena (synthetic) | 1 | PASS | navigated: 200 -> /visits/5415639a-2bc6-49c6-9ade-fae8089997d6 |
| UI-0229 | web | worker | /summary | button | Mark done | 4 | NOT TESTED | repeat of UI-0245 (same component; this occurrence not exercised) |
| UI-0230 | web | worker | /summary | link | Meena (synthetic) | 2 | PASS | navigated: 200 -> /visits/4276aa8c-d0ef-4e27-b2c1-eaa5767c530d |
| UI-0231 | web | worker | /summary | button | Mark done | 5 | NOT TESTED | repeat of UI-0245 (same component; this occurrence not exercised) |
| UI-0232 | web | worker | /summary | link | Meena (synthetic) | 3 | PASS | navigated: 200 -> /visits/c918cfeb-e2a5-4f91-bef1-e79ce114c3cd |
| UI-0233 | web | worker | /summary | button | Mark done | 6 | NOT TESTED | repeat of UI-0245 (same component; this occurrence not exercised) |
| UI-0234 | web | worker | /summary | link | Meena (synthetic) | 4 | PASS | navigated: 200 -> /visits/8b329d98-b754-4af8-946f-77d81f44829d |
| UI-0235 | web | worker | /summary | button | Mark done | 7 | NOT TESTED | repeat of UI-0245 (same component; this occurrence not exercised) |
| UI-0236 | web | worker | /profile | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0237 | web | worker | /profile | link | Home | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0238 | web | worker | /profile | link | Record | 1 | PASS | navigated: 200 -> /visits/new |
| UI-0239 | web | worker | /profile | link | Visits | 1 | PASS | navigated: 200 -> /visits |
| UI-0240 | web | worker | /profile | link | Follow-ups | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0241 | web | worker | /profile | link | Today | 1 | PASS | navigated: 200 -> /summary |
| UI-0242 | web | worker | /profile | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0243 | web | worker | /profile | textbox | Full name | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0244 | web | worker | /profile | combobox | Default language for voice input | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0245 | web | worker | /profile | button | Save profile | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0246 | web | worker | /profile | link | what ASHA Scribe stores and why | 1 | PASS | navigated: 200 -> /privacy |
| UI-0247 | web | supervisor | /supervisor | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /supervisor |
| UI-0248 | web | supervisor | /supervisor | link | Workers | 1 | PASS | navigated: 200 -> /supervisor |
| UI-0249 | web | supervisor | /supervisor | link | Profile | 1 | PASS | navigated: 200 -> /profile |
| UI-0250 | web | supervisor | /supervisor | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0251 | web | supervisor | /supervisor | link | Anita (synthetic) | 1 | PASS | navigated: 200 -> /visits/ec03a409-8dd3-48d9-85aa-28bb7cf59452 |
| UI-0252 | web | supervisor | /supervisor | link | Baby of Pooja (synthetic) | 1 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0253 | web | supervisor | /supervisor | link | Baby of Pooja (synthetic) | 2 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0254 | web | supervisor | /supervisor | link | Meena (synthetic) | 1 | PASS | navigated: 200 -> /visits/5415639a-2bc6-49c6-9ade-fae8089997d6 |
| UI-0255 | web | supervisor | /supervisor | link | Meena (synthetic) | 2 | PASS | navigated: 200 -> /visits/4276aa8c-d0ef-4e27-b2c1-eaa5767c530d |
| UI-0256 | web | supervisor | /supervisor | link | ಲಕ್ಷ್ಮಿ (synthetic) | 1 | PASS | navigated: 200 -> /visits/c929ba73-0492-4b61-a541-2180d345ebde |
| UI-0257 | web | supervisor | /supervisor | link | Kavitha Gowda (demo worker) | 1 | PASS | navigated: 200 -> /supervisor/6ec40bb3-36f6-4d65-9aab-87fd924e1dc4 |
| UI-0258 | web | supervisor | /supervisor | link | Sunita Devi (demo worker) | 1 | PASS | navigated: 200 -> /supervisor/3fea04ca-dcda-41c3-8527-53513a95377a |
| UI-0259 | web | supervisor | /supervisor/{id} | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /supervisor |
| UI-0260 | web | supervisor | /supervisor/{id} | link | Workers | 1 | PASS | navigated: 200 -> /supervisor |
| UI-0261 | web | supervisor | /supervisor/{id} | link | Profile | 1 | PASS | navigated: 200 -> /profile |
| UI-0262 | web | supervisor | /supervisor/{id} | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0263 | web | supervisor | /supervisor/{id} | link | All workers | 1 | PASS | navigated: 200 -> /supervisor |
| UI-0264 | web | supervisor | /supervisor/{id} | link | Anita (synthetic) | 1 | PASS | navigated: 200 -> /visits/ec03a409-8dd3-48d9-85aa-28bb7cf59452 |
| UI-0265 | web | supervisor | /supervisor/{id} | link | Baby of Pooja (synthetic) | 1 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0266 | web | supervisor | /supervisor/{id} | link | Baby of Pooja (synthetic) | 2 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0267 | web | supervisor | /supervisor/{id} | link | Meena (synthetic) | 1 | PASS | navigated: 200 -> /visits/5415639a-2bc6-49c6-9ade-fae8089997d6 |
| UI-0268 | web | supervisor | /supervisor/{id} | link | Meena (synthetic) | 2 | PASS | navigated: 200 -> /visits/4276aa8c-d0ef-4e27-b2c1-eaa5767c530d |
| UI-0269 | web | supervisor | /supervisor/{id} | link | Lakshmi (synthetic) | 1 | PASS | navigated: 200 -> /visits/c643dd22-8558-402b-8909-a05bc2739567 |
| UI-0270 | web | supervisor | /supervisor/{id} | link | Lakshmi | 1 | PASS | navigated: 200 -> /visits/46284f65-8c4c-456a-8ee0-d5d31e930def |
| UI-0271 | web | supervisor | /supervisor/{id} | link | Lakshmi | 2 | PASS | navigated: 200 -> /visits/9ccb6496-f811-413b-9c52-228b5866f360 |
| UI-0272 | web | supervisor | /supervisor/{id} | link | Lakshmi | 3 | PASS | navigated: 200 -> /visits/99bd5a5e-f557-4abf-8013-1f85cd9e47ad |
| UI-0273 | web | supervisor | /supervisor/{id} | link | Lakshmi | 4 | PASS | navigated: 200 -> /visits/438999ff-cefd-4e14-bffb-dfbdb3ad4a14 |
| UI-0274 | web | supervisor | /supervisor/{id} | link | Lakshmi | 5 | PASS | navigated: 200 -> /visits/88a94b55-8d2e-4474-b83f-1f0cfe393b9a |
| UI-0275 | web | supervisor | /supervisor/{id} | link | Lakshmi | 6 | PASS | navigated: 200 -> /visits/69574f90-1d59-470d-8c67-bf5c02f202a5 |
| UI-0276 | web | supervisor | /supervisor/{id} | link | Lakshmi | 7 | PASS | navigated: 200 -> /visits/f7d03fd1-3b69-4ce7-abea-678b1267307d |
| UI-0277 | web | supervisor | /supervisor/{id} | link | Lakshmi | 8 | PASS | navigated: 200 -> /visits/7d184d4c-3456-4d1a-8024-d262ca3cd775 |
| UI-0278 | web | supervisor | /supervisor/{id} | link | Lakshmi | 9 | PASS | navigated: 200 -> /visits/6b0e9cbe-5601-47ee-ab49-0b68223fca55 |
| UI-0279 | web | supervisor | /supervisor/{id} | link | Lakshmi | 10 | PASS | navigated: 200 -> /visits/27836ece-4902-455e-9212-81bdaea397b9 |
| UI-0280 | web | supervisor | /supervisor/{id} | link | Meena (synthetic) | 3 | PASS | navigated: 200 -> /visits/c918cfeb-e2a5-4f91-bef1-e79ce114c3cd |
| UI-0281 | web | supervisor | /supervisor/{id} | link | Meena (synthetic) | 4 | PASS | navigated: 200 -> /visits/8b329d98-b754-4af8-946f-77d81f44829d |
| UI-0282 | web | supervisor | /supervisor/{id} | link | Lakshmi | 11 | PASS | navigated: 200 -> /visits/46284f65-8c4c-456a-8ee0-d5d31e930def |
| UI-0283 | web | supervisor | /supervisor/{id} | link | Lakshmi | 12 | PASS | navigated: 200 -> /visits/9ccb6496-f811-413b-9c52-228b5866f360 |
| UI-0284 | web | supervisor | /supervisor/{id} | link | Lakshmi | 13 | PASS | navigated: 200 -> /visits/99bd5a5e-f557-4abf-8013-1f85cd9e47ad |
| UI-0285 | web | supervisor | /supervisor/{id} | link | Lakshmi | 14 | PASS | navigated: 200 -> /visits/438999ff-cefd-4e14-bffb-dfbdb3ad4a14 |
| UI-0286 | web | supervisor | /supervisor/{id} | link | Lakshmi | 15 | PASS | navigated: 200 -> /visits/88a94b55-8d2e-4474-b83f-1f0cfe393b9a |
| UI-0287 | web | supervisor | /supervisor/{id} | link | Lakshmi | 16 | PASS | navigated: 200 -> /visits/69574f90-1d59-470d-8c67-bf5c02f202a5 |
| UI-0288 | web | supervisor | /supervisor/{id} | link | Lakshmi | 17 | PASS | navigated: 200 -> /visits/f7d03fd1-3b69-4ce7-abea-678b1267307d |
| UI-0289 | web | supervisor | /supervisor/{id} | link | Lakshmi | 18 | PASS | navigated: 200 -> /visits/7d184d4c-3456-4d1a-8024-d262ca3cd775 |
| UI-0290 | web | supervisor | /supervisor/{id} | link | Lakshmi | 19 | PASS | navigated: 200 -> /visits/6b0e9cbe-5601-47ee-ab49-0b68223fca55 |
| UI-0291 | web | supervisor | /supervisor/{id} | link | Lakshmi | 20 | PASS | navigated: 200 -> /visits/27836ece-4902-455e-9212-81bdaea397b9 |
| UI-0292 | web | supervisor | /supervisor/{id} | link | Lakshmi | 21 | PASS | navigated: 200 -> /visits/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0293 | web | supervisor | /supervisor/{id} | link | Lakshmi | 22 | PASS | navigated: 200 -> /visits/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0294 | web | supervisor | /supervisor/{id} | link | Race (synthetic) | 1 | PASS | navigated: 200 -> /visits/45eab555-99d7-41dc-991c-a2ac385e6585 |
| UI-0295 | web | supervisor | /supervisor/{id} | link | Meena (synthetic) Monday, 30 November 2026 · Antenatal (pregnancy) 1 o | 1 | PASS | navigated: 200 -> /visits/8b329d98-b754-4af8-946f-77d81f44829d |
| UI-0296 | web | supervisor | /supervisor/{id} | link | Meena (synthetic) Monday, 30 November 2026 · Antenatal (pregnancy) 1 o | 2 | PASS | navigated: 200 -> /visits/c918cfeb-e2a5-4f91-bef1-e79ce114c3cd |
| UI-0297 | web | supervisor | /supervisor/{id} | link | Race (synthetic) Monday, 30 November 2026 · General household visit 1  | 1 | PASS | navigated: 200 -> /visits/45eab555-99d7-41dc-991c-a2ac385e6585 |
| UI-0298 | web | supervisor | /supervisor/{id} | link | <img src=x onerror=alert(1)> (synthetic) Monday, 30 November 2026 · Ge | 1 | PASS | navigated: 200 -> /visits/2688e8a4-bb42-43fd-8463-946c92d37bc0 |
| UI-0299 | web | supervisor | /supervisor/{id} | link | Lakshmi Monday, 30 November 2026 · Antenatal (pregnancy) 2 open | 1 | PASS | navigated: 200 -> /visits/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0300 | web | supervisor | /supervisor/{id} | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open | 1 | PASS | navigated: 200 -> /visits/27836ece-4902-455e-9212-81bdaea397b9 |
| UI-0301 | web | supervisor | /supervisor/{id} | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open | 2 | PASS | navigated: 200 -> /visits/6b0e9cbe-5601-47ee-ab49-0b68223fca55 |
| UI-0302 | web | supervisor | /supervisor/{id} | link | Meena (synthetic) Friday, 27 November 2026 · Antenatal (pregnancy) 1 o | 1 | PASS | navigated: 200 -> /visits/4276aa8c-d0ef-4e27-b2c1-eaa5767c530d |
| UI-0303 | web | supervisor | /supervisor/{id} | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open | 3 | PASS | navigated: 200 -> /visits/7d184d4c-3456-4d1a-8024-d262ca3cd775 |
| UI-0304 | web | supervisor | /supervisor/{id} | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open | 4 | PASS | navigated: 200 -> /visits/f7d03fd1-3b69-4ce7-abea-678b1267307d |
| UI-0305 | web | supervisor | /supervisor/{id} | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open | 5 | PASS | navigated: 200 -> /visits/69574f90-1d59-470d-8c67-bf5c02f202a5 |
| UI-0306 | web | supervisor | /supervisor/{id} | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open | 6 | PASS | navigated: 200 -> /visits/88a94b55-8d2e-4474-b83f-1f0cfe393b9a |
| UI-0307 | web | supervisor | /supervisor/{id} | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open | 7 | PASS | navigated: 200 -> /visits/438999ff-cefd-4e14-bffb-dfbdb3ad4a14 |
| UI-0308 | web | supervisor | /supervisor/{id} | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open | 8 | PASS | navigated: 200 -> /visits/99bd5a5e-f557-4abf-8013-1f85cd9e47ad |
| UI-0309 | web | supervisor | /supervisor/{id} | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open | 9 | PASS | navigated: 200 -> /visits/9ccb6496-f811-413b-9c52-228b5866f360 |
| UI-0310 | web | supervisor | /supervisor/{id} | link | Lakshmi Friday, 27 November 2026 · Antenatal (pregnancy) 2 open | 10 | PASS | navigated: 200 -> /visits/46284f65-8c4c-456a-8ee0-d5d31e930def |
| UI-0311 | web | supervisor | /supervisor/{id} | link | Meena (synthetic) Friday, 27 November 2026 · Antenatal (pregnancy) 1 o | 2 | PASS | navigated: 200 -> /visits/5415639a-2bc6-49c6-9ade-fae8089997d6 |
| UI-0312 | web | supervisor | /supervisor/{id} | link | Lakshmi (synthetic) Friday, 27 November 2026 · Antenatal (pregnancy) 1 | 1 | PASS | navigated: 200 -> /visits/c643dd22-8558-402b-8909-a05bc2739567 |
| UI-0313 | web | supervisor | /supervisor/{id} | link | Baby of Pooja (synthetic) Tuesday, 24 November 2026 · Immunisation 2 o | 1 | PASS | navigated: 200 -> /visits/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0314 | web | supervisor | /supervisor/{id} | link | Anita (synthetic) Saturday, 21 November 2026 · Postnatal (after delive | 1 | PASS | navigated: 200 -> /visits/ec03a409-8dd3-48d9-85aa-28bb7cf59452 |
| UI-0315 | web | supervisor | /profile | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /supervisor |
| UI-0316 | web | supervisor | /profile | link | Workers | 1 | PASS | navigated: 200 -> /supervisor |
| UI-0317 | web | supervisor | /profile | link | Profile | 1 | PASS | navigated: 200 -> /profile |
| UI-0318 | web | supervisor | /profile | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0319 | web | supervisor | /profile | textbox | Full name | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0320 | web | supervisor | /profile | combobox | Default language for voice input | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0321 | web | supervisor | /profile | button | Save profile | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0322 | web | supervisor | /profile | link | what ASHA Scribe stores and why | 1 | PASS | navigated: 200 -> /privacy |
| UI-0323 | web | admin | /admin | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /admin |
| UI-0324 | web | admin | /admin | link | Users | 1 | PASS | navigated: 200 -> /admin |
| UI-0325 | web | admin | /admin | link | Profile | 1 | PASS | navigated: 200 -> /profile |
| UI-0326 | web | admin | /admin | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0327 | web | admin | /admin | combobox | Supervisor | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0328 | web | admin | /admin | combobox | ASHA worker | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0329 | web | admin | /admin | button | Assign | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0330 | web | admin | /admin | button | Remove | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0331 | web | admin | /admin | button | Remove | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0332 | web | admin | /admin | combobox | Access level | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0333 | web | admin | /admin | button | Change access | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0334 | web | admin | /admin | button | Reactivate | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0335 | web | admin | /admin | combobox | Access level | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0336 | web | admin | /admin | button | Change access | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0337 | web | admin | /admin | button | Reactivate | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0338 | web | admin | /admin | combobox | Access level | 3 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0339 | web | admin | /admin | button | Change access | 3 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0340 | web | admin | /admin | button | Reactivate | 3 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0341 | web | admin | /admin | combobox | Access level | 4 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0342 | web | admin | /admin | button | Change access | 4 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0343 | web | admin | /admin | button | Reactivate | 4 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0344 | web | admin | /admin | combobox | Access level | 5 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0345 | web | admin | /admin | button | Change access | 5 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0346 | web | admin | /admin | button | Reactivate | 5 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0347 | web | admin | /admin | combobox | Access level | 6 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0348 | web | admin | /admin | button | Change access | 6 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0349 | web | admin | /admin | button | Reactivate | 6 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0350 | web | admin | /admin | combobox | Access level | 7 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0351 | web | admin | /admin | button | Change access | 7 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0352 | web | admin | /admin | button | Deactivate | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0353 | web | admin | /admin | combobox | Access level | 8 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0354 | web | admin | /admin | button | Change access | 8 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0355 | web | admin | /admin | button | Deactivate | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0356 | web | admin | /admin | combobox | Access level | 9 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0357 | web | admin | /admin | button | Change access | 9 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0358 | web | admin | /admin | button | Deactivate | 3 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0359 | web | admin | /admin | combobox | Access level | 10 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0360 | web | admin | /admin | button | Change access | 10 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0361 | web | admin | /admin | button | Deactivate | 4 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0362 | web | admin | /admin | combobox | Access level | 11 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0363 | web | admin | /admin | button | Change access | 11 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0364 | web | admin | /admin | button | Deactivate | 5 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0365 | web | admin | /admin | combobox | Access level | 12 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0366 | web | admin | /admin | button | Change access | 12 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0367 | web | admin | /admin | button | Deactivate | 6 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0368 | web | admin | /admin | combobox | Access level | 13 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0369 | web | admin | /admin | button | Change access | 13 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0370 | web | admin | /admin | button | Deactivate | 7 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0371 | web | admin | /admin | combobox | Access level | 14 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0372 | web | admin | /admin | button | Change access | 14 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0373 | web | admin | /admin | button | Deactivate | 8 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0374 | web | admin | /admin | combobox | Access level | 15 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0375 | web | admin | /admin | button | Change access | 15 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0376 | web | admin | /admin | button | Deactivate | 9 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0377 | web | admin | /admin | combobox | Access level | 16 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0378 | web | admin | /admin | button | Change access | 16 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0379 | web | admin | /admin | button | Reactivate | 7 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0380 | web | admin | /admin | combobox | Access level | 17 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0381 | web | admin | /admin | button | Change access | 17 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0382 | web | admin | /admin | button | Reactivate | 8 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0383 | web | admin | /admin | combobox | Access level | 18 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0384 | web | admin | /admin | button | Change access | 18 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0385 | web | admin | /admin | button | Reactivate | 9 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0386 | web | admin | /admin | combobox | Access level | 19 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0387 | web | admin | /admin | button | Change access | 19 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0388 | web | admin | /admin | button | Reactivate | 10 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0389 | web | admin | /admin | combobox | Access level | 20 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0390 | web | admin | /admin | button | Change access | 20 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0391 | web | admin | /admin | button | Deactivate | 10 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0392 | web | admin | /admin | combobox | Access level | 21 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0393 | web | admin | /admin | button | Change access | 21 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0394 | web | admin | /admin | button | Deactivate | 11 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0395 | web | admin | /admin | combobox | Access level | 22 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0396 | web | admin | /admin | button | Change access | 22 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0397 | web | admin | /admin | button | Deactivate | 12 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0398 | web | admin | /admin | combobox | Access level | 23 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0399 | web | admin | /admin | button | Change access | 23 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0400 | web | admin | /admin | button | Deactivate | 13 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0401 | web | admin | /admin | combobox | Access level | 24 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0402 | web | admin | /admin | button | Change access | 24 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0403 | web | admin | /admin | button | Deactivate | 14 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0404 | web | admin | /admin | combobox | Access level | 25 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0405 | web | admin | /admin | button | Change access | 25 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0406 | web | admin | /admin | button | Deactivate | 15 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0407 | web | admin | /admin | combobox | Access level | 26 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0408 | web | admin | /admin | button | Change access | 26 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0409 | web | admin | /admin | button | Deactivate | 16 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0410 | web | admin | /admin | combobox | Access level | 27 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0411 | web | admin | /admin | button | Change access | 27 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0412 | web | admin | /admin | button | Deactivate | 17 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0413 | web | admin | /admin | combobox | Access level | 28 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0414 | web | admin | /admin | button | Change access | 28 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0415 | web | admin | /admin | button | Deactivate | 18 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0416 | web | admin | /admin | combobox | Access level | 29 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0417 | web | admin | /admin | button | Change access | 29 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0418 | web | admin | /admin | button | Deactivate | 19 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0419 | web | admin | /admin | combobox | Access level | 30 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0420 | web | admin | /admin | button | Change access | 30 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0421 | web | admin | /admin | button | Deactivate | 20 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0422 | web | admin | /admin | combobox | Access level | 31 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0423 | web | admin | /admin | button | Change access | 31 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0424 | web | admin | /admin | button | Deactivate | 21 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0425 | web | admin | /admin | combobox | Access level | 32 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0426 | web | admin | /admin | button | Change access | 32 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0427 | web | admin | /admin | button | Deactivate | 22 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0428 | web | admin | /admin | combobox | Access level | 33 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0429 | web | admin | /admin | button | Change access | 33 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0430 | web | admin | /admin | button | Deactivate | 23 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0431 | web | admin | /admin | combobox | Access level | 34 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0432 | web | admin | /admin | button | Change access | 34 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0433 | web | admin | /admin | button | Deactivate | 24 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0434 | web | admin | /admin | combobox | Access level | 35 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0435 | web | admin | /admin | button | Change access | 35 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0436 | web | admin | /admin | button | Deactivate | 25 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0437 | web | admin | /profile | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /admin |
| UI-0438 | web | admin | /profile | link | Users | 1 | PASS | navigated: 200 -> /admin |
| UI-0439 | web | admin | /profile | link | Profile | 1 | PASS | navigated: 200 -> /profile |
| UI-0440 | web | admin | /profile | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0441 | web | admin | /profile | textbox | Full name | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0442 | web | admin | /profile | combobox | Default language for voice input | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0443 | web | admin | /profile | button | Save profile | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0444 | web | admin | /profile | link | what ASHA Scribe stores and why | 1 | PASS | navigated: 200 -> /privacy |
| UI-0445 | web | worker | /visits/new (review step) | link | ASHA Scribe | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0446 | web | worker | /visits/new (review step) | link | Home | 1 | PASS | navigated: 200 -> /dashboard |
| UI-0447 | web | worker | /visits/new (review step) | link | Record | 1 | PASS | navigated: 200 -> /visits/new |
| UI-0448 | web | worker | /visits/new (review step) | link | Visits | 1 | PASS | navigated: 200 -> /visits |
| UI-0449 | web | worker | /visits/new (review step) | link | Follow-ups | 1 | PASS | navigated: 200 -> /follow-ups |
| UI-0450 | web | worker | /visits/new (review step) | link | Today | 1 | PASS | navigated: 200 -> /summary |
| UI-0451 | web | worker | /visits/new (review step) | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0452 | web | worker | /visits/new (review step) | textbox | Patient name | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0453 | web | worker | /visits/new (review step) | textbox | Visit date | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0454 | web | worker | /visits/new (review step) | combobox | Type of visit | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0455 | web | worker | /visits/new (review step) | textbox | What (item 1) | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0456 | web | worker | /visits/new (review step) | textbox | Detail | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0457 | web | worker | /visits/new (review step) | radio | Reported | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0458 | web | worker | /visits/new (review step) | radio | Confirmed by me | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0459 | web | worker | /visits/new (review step) | button | Remove item 1 | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0460 | web | worker | /visits/new (review step) | textbox | What (item 2) | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0461 | web | worker | /visits/new (review step) | textbox | Detail | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0462 | web | worker | /visits/new (review step) | radio | Reported | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0463 | web | worker | /visits/new (review step) | radio | Confirmed by me | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0464 | web | worker | /visits/new (review step) | button | Remove item 2 | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0465 | web | worker | /visits/new (review step) | button | Add information | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0466 | web | worker | /visits/new (review step) | textbox | Visit notes | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0467 | web | worker | /visits/new (review step) | textbox | Task 1 | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0468 | web | worker | /visits/new (review step) | textbox | Due date | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0469 | web | worker | /visits/new (review step) | button | Save without a date | 1 | PASS | web flow tests |
| UI-0470 | web | worker | /visits/new (review step) | button | Remove task 1 | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0471 | web | worker | /visits/new (review step) | textbox | Task 2 | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0472 | web | worker | /visits/new (review step) | textbox | Due date | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0473 | web | worker | /visits/new (review step) | button | Monday, 30 November 2026 | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0474 | web | worker | /visits/new (review step) | button | Monday, 7 December 2026 | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0475 | web | worker | /visits/new (review step) | button | Save without a date | 2 | NOT TESTED | repeat of UI-0636 (same component; this occurrence not exercised) |
| UI-0476 | web | worker | /visits/new (review step) | button | Remove task 2 | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0477 | web | worker | /visits/new (review step) | button | Add follow-up | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0478 | web | worker | /visits/new (review step) | checkbox | I have checked this record. It contains only what was said or what I c | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0479 | web | worker | /visits/new (review step) | button | Back to description | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0480 | web | worker | /visits/new (review step) | button | Save visit | 1 | PASS | web flow tests |
| UI-0481 | phone | anonymous | welcome | button | Next | 1 | PASS | phone flow tests |
| UI-0482 | phone | anonymous | onboarding | button | Next | 1 | PASS | phone flow tests |
| UI-0483 | phone | anonymous | login | textbox | Email | 1 | PASS | phone flow tests |
| UI-0484 | phone | anonymous | login | textbox | Password | 1 | PASS | phone flow tests |
| UI-0485 | phone | anonymous | login | textbox | Server address | 1 | PASS | flow tests (label) |
| UI-0486 | phone | anonymous | login | button | Sign in | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0487 | phone | anonymous | login | link | Privacy policy | 1 | PASS | opened http://localhost:3100/privacy |
| UI-0488 | phone | worker | home | button | Record a visit | 1 | PASS | phone flow tests |
| UI-0489 | phone | worker | home | link | Anita (synthetic) | 1 | PASS | tapped: opened /visit/ec03a409-8dd3-48d9-85aa-28bb7cf59452 |
| UI-0490 | phone | worker | home | button | Mark done | 1 | PASS | phone flow tests |
| UI-0491 | phone | worker | home | link | Baby of Pooja (synthetic) | 1 | PASS | tapped: opened /visit/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0492 | phone | worker | home | button | Mark done | 2 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0493 | phone | worker | home | link | Baby of Pooja (synthetic) | 2 | PASS | tapped: opened /visit/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0494 | phone | worker | home | button | Mark done | 3 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0495 | phone | worker | home | link | Meena (synthetic) | 1 | PASS | tapped: opened /visit/5415639a-2bc6-49c6-9ade-fae8089997d6 |
| UI-0496 | phone | worker | home | button | Mark done | 4 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0497 | phone | worker | home | link | Meena (synthetic) | 2 | PASS | tapped: opened /visit/4276aa8c-d0ef-4e27-b2c1-eaa5767c530d |
| UI-0498 | phone | worker | home | button | Mark done | 5 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0499 | phone | worker | home | link | Lakshmi (synthetic) | 1 | PASS | tapped: opened /visit/c643dd22-8558-402b-8909-a05bc2739567 |
| UI-0500 | phone | worker | home | button | Mark done | 6 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0501 | phone | worker | home | link | Lakshmi | 1 | PASS | tapped: opened /visit/46284f65-8c4c-456a-8ee0-d5d31e930def |
| UI-0502 | phone | worker | home | button | Mark done | 7 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0503 | phone | worker | home | link | Lakshmi | 2 | PASS | tapped: opened /visit/9ccb6496-f811-413b-9c52-228b5866f360 |
| UI-0504 | phone | worker | home | button | Mark done | 8 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0505 | phone | worker | home | link | Lakshmi | 3 | PASS | tapped: opened /visit/99bd5a5e-f557-4abf-8013-1f85cd9e47ad |
| UI-0506 | phone | worker | home | button | Mark done | 9 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0507 | phone | worker | home | link | Lakshmi | 4 | PASS | tapped: opened /visit/438999ff-cefd-4e14-bffb-dfbdb3ad4a14 |
| UI-0508 | phone | worker | home | button | Mark done | 10 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0509 | phone | worker | home | link | Lakshmi | 5 | PASS | tapped: opened /visit/88a94b55-8d2e-4474-b83f-1f0cfe393b9a |
| UI-0510 | phone | worker | home | button | Mark done | 11 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0511 | phone | worker | home | link | Lakshmi | 6 | PASS | tapped: opened /visit/69574f90-1d59-470d-8c67-bf5c02f202a5 |
| UI-0512 | phone | worker | home | button | Mark done | 12 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0513 | phone | worker | home | link | Lakshmi | 7 | PASS | tapped: opened /visit/f7d03fd1-3b69-4ce7-abea-678b1267307d |
| UI-0514 | phone | worker | home | button | Mark done | 13 | NOT TESTED | repeat of UI-0657 (same component; this occurrence not exercised) |
| UI-0515 | phone | worker | home | link | Meena (synthetic) 2026-11-30 · Antenatal (pregnancy) | 1 | PASS | tapped: opened /visit/8b329d98-b754-4af8-946f-77d81f44829d |
| UI-0516 | phone | worker | home | link | Meena (synthetic) 2026-11-30 · Antenatal (pregnancy) | 2 | PASS | tapped: opened /visit/c918cfeb-e2a5-4f91-bef1-e79ce114c3cd |
| UI-0517 | phone | worker | home | link | Race (synthetic) 2026-11-30 · General household visit | 1 | PASS | tapped: opened /visit/45eab555-99d7-41dc-991c-a2ac385e6585 |
| UI-0518 | phone | worker | home | link | <img src=x onerror=alert(1)> (synthetic) 2026-11-30 · General househol | 1 | PASS | tapped: opened /visit/2688e8a4-bb42-43fd-8463-946c92d37bc0 |
| UI-0519 | phone | worker | home | link | Lakshmi 2026-11-30 · Antenatal (pregnancy) | 1 | PASS | tapped: opened /visit/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0520 | phone | worker | home | tab |   Home | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0521 | phone | worker | home | tab |   Record | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0522 | phone | worker | home | tab |   Visits | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0523 | phone | worker | home | tab |   Follow-ups | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0524 | phone | worker | home | tab |   Account | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0525 | phone | worker | record | radio | English | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0526 | phone | worker | record | radio | हिन्दी | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0527 | phone | worker | record | radio | ಕನ್ನಡ | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0528 | phone | worker | record | textbox | Visit description | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0529 | phone | worker | record | button | Fill in the example (synthetic) | 1 | PASS | phone flow tests |
| UI-0530 | phone | worker | record | button | Continue to review | 1 | PASS | phone flow tests |
| UI-0531 | phone | worker | record | tab |   Home | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0532 | phone | worker | record | tab |   Record | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0533 | phone | worker | record | tab |   Visits | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0534 | phone | worker | record | tab |   Follow-ups | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0535 | phone | worker | record | tab |   Account | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0536 | phone | worker | visits | textbox | Search by patient name | 1 | PASS | phone flow tests |
| UI-0537 | phone | worker | visits | link | Meena (synthetic) 2026-11-30 · Antenatal (pregnancy) 1 follow-up to do | 1 | PASS | tapped: opened /visit/8b329d98-b754-4af8-946f-77d81f44829d |
| UI-0538 | phone | worker | visits | link | Meena (synthetic) 2026-11-30 · Antenatal (pregnancy) 1 follow-up to do | 2 | PASS | tapped: opened /visit/c918cfeb-e2a5-4f91-bef1-e79ce114c3cd |
| UI-0539 | phone | worker | visits | link | Race (synthetic) 2026-11-30 · General household visit 1 follow-up to d | 1 | PASS | tapped: opened /visit/45eab555-99d7-41dc-991c-a2ac385e6585 |
| UI-0540 | phone | worker | visits | link | <img src=x onerror=alert(1)> (synthetic) 2026-11-30 · General househol | 1 | PASS | tapped: opened /visit/2688e8a4-bb42-43fd-8463-946c92d37bc0 |
| UI-0541 | phone | worker | visits | link | Lakshmi 2026-11-30 · Antenatal (pregnancy) 2 follow-ups to do | 1 | PASS | tapped: opened /visit/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0542 | phone | worker | visits | link | Lakshmi 2026-11-27 · Antenatal (pregnancy) 2 follow-ups to do | 1 | PASS | tapped: opened /visit/27836ece-4902-455e-9212-81bdaea397b9 |
| UI-0543 | phone | worker | visits | link | Lakshmi 2026-11-27 · Antenatal (pregnancy) 2 follow-ups to do | 2 | PASS | tapped: opened /visit/6b0e9cbe-5601-47ee-ab49-0b68223fca55 |
| UI-0544 | phone | worker | visits | link | Meena (synthetic) 2026-11-27 · Antenatal (pregnancy) 1 follow-up to do | 1 | PASS | tapped: opened /visit/4276aa8c-d0ef-4e27-b2c1-eaa5767c530d |
| UI-0545 | phone | worker | visits | link | Lakshmi 2026-11-27 · Antenatal (pregnancy) 2 follow-ups to do | 3 | PASS | tapped: opened /visit/7d184d4c-3456-4d1a-8024-d262ca3cd775 |
| UI-0546 | phone | worker | visits | link | Lakshmi 2026-11-27 · Antenatal (pregnancy) 2 follow-ups to do | 4 | PASS | tapped: opened /visit/f7d03fd1-3b69-4ce7-abea-678b1267307d |
| UI-0547 | phone | worker | visits | link | Lakshmi 2026-11-27 · Antenatal (pregnancy) 2 follow-ups to do | 5 | PASS | tapped: opened /visit/69574f90-1d59-470d-8c67-bf5c02f202a5 |
| UI-0548 | phone | worker | visits | link | Lakshmi 2026-11-27 · Antenatal (pregnancy) 2 follow-ups to do | 6 | PASS | tapped: opened /visit/88a94b55-8d2e-4474-b83f-1f0cfe393b9a |
| UI-0549 | phone | worker | visits | link | Lakshmi 2026-11-27 · Antenatal (pregnancy) 2 follow-ups to do | 7 | PASS | tapped: opened /visit/438999ff-cefd-4e14-bffb-dfbdb3ad4a14 |
| UI-0550 | phone | worker | visits | link | Lakshmi 2026-11-27 · Antenatal (pregnancy) 2 follow-ups to do | 8 | PASS | tapped: opened /visit/99bd5a5e-f557-4abf-8013-1f85cd9e47ad |
| UI-0551 | phone | worker | visits | link | Lakshmi 2026-11-27 · Antenatal (pregnancy) 2 follow-ups to do | 9 | PASS | tapped: opened /visit/9ccb6496-f811-413b-9c52-228b5866f360 |
| UI-0552 | phone | worker | visits | link | Lakshmi 2026-11-27 · Antenatal (pregnancy) 2 follow-ups to do | 10 | PASS | tapped: opened /visit/46284f65-8c4c-456a-8ee0-d5d31e930def |
| UI-0553 | phone | worker | visits | link | Meena (synthetic) 2026-11-27 · Antenatal (pregnancy) 1 follow-up to do | 2 | PASS | tapped: opened /visit/5415639a-2bc6-49c6-9ade-fae8089997d6 |
| UI-0554 | phone | worker | visits | link | Lakshmi (synthetic) 2026-11-27 · Antenatal (pregnancy) 1 follow-up to  | 1 | PASS | tapped: opened /visit/c643dd22-8558-402b-8909-a05bc2739567 |
| UI-0555 | phone | worker | visits | link | Baby of Pooja (synthetic) 2026-11-24 · Immunisation 2 follow-ups to do | 1 | PASS | tapped: opened /visit/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0556 | phone | worker | visits | link | Anita (synthetic) 2026-11-21 · Postnatal (after delivery) 1 follow-up  | 1 | PASS | tapped: opened /visit/ec03a409-8dd3-48d9-85aa-28bb7cf59452 |
| UI-0557 | phone | worker | visits | tab |   Home | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0558 | phone | worker | visits | tab |   Record | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0559 | phone | worker | visits | tab |   Visits | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0560 | phone | worker | visits | tab |   Follow-ups | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0561 | phone | worker | visits | tab |   Account | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0562 | phone | worker | follow-ups | radio | To do | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0563 | phone | worker | follow-ups | radio | Overdue | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0564 | phone | worker | follow-ups | radio | Done | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0565 | phone | worker | follow-ups | radio | All | 1 | PASS | phone flow tests |
| UI-0566 | phone | worker | follow-ups | link | Anita (synthetic) | 1 | PASS | tapped: opened /visit/ec03a409-8dd3-48d9-85aa-28bb7cf59452 |
| UI-0567 | phone | worker | follow-ups | button | Mark done | 1 | PASS | phone flow tests |
| UI-0568 | phone | worker | follow-ups | link | Baby of Pooja (synthetic) | 1 | PASS | tapped: opened /visit/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0569 | phone | worker | follow-ups | button | Mark done | 2 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0570 | phone | worker | follow-ups | link | Baby of Pooja (synthetic) | 2 | PASS | tapped: opened /visit/1d54d756-3732-43c4-992f-9d893d1b08b3 |
| UI-0571 | phone | worker | follow-ups | button | Mark done | 3 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0572 | phone | worker | follow-ups | link | Meena (synthetic) | 1 | PASS | tapped: opened /visit/4276aa8c-d0ef-4e27-b2c1-eaa5767c530d |
| UI-0573 | phone | worker | follow-ups | button | Mark done | 4 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0574 | phone | worker | follow-ups | link | Meena (synthetic) | 2 | PASS | tapped: opened /visit/5415639a-2bc6-49c6-9ade-fae8089997d6 |
| UI-0575 | phone | worker | follow-ups | button | Mark done | 5 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0576 | phone | worker | follow-ups | link | Lakshmi | 1 | PASS | tapped: opened /visit/27836ece-4902-455e-9212-81bdaea397b9 |
| UI-0577 | phone | worker | follow-ups | button | Mark done | 6 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0578 | phone | worker | follow-ups | link | Lakshmi | 2 | PASS | tapped: opened /visit/6b0e9cbe-5601-47ee-ab49-0b68223fca55 |
| UI-0579 | phone | worker | follow-ups | button | Mark done | 7 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0580 | phone | worker | follow-ups | link | Lakshmi | 3 | PASS | tapped: opened /visit/7d184d4c-3456-4d1a-8024-d262ca3cd775 |
| UI-0581 | phone | worker | follow-ups | button | Mark done | 8 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0582 | phone | worker | follow-ups | link | Lakshmi | 4 | PASS | tapped: opened /visit/f7d03fd1-3b69-4ce7-abea-678b1267307d |
| UI-0583 | phone | worker | follow-ups | button | Mark done | 9 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0584 | phone | worker | follow-ups | link | Lakshmi | 5 | PASS | tapped: opened /visit/69574f90-1d59-470d-8c67-bf5c02f202a5 |
| UI-0585 | phone | worker | follow-ups | button | Mark done | 10 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0586 | phone | worker | follow-ups | link | Lakshmi | 6 | PASS | tapped: opened /visit/88a94b55-8d2e-4474-b83f-1f0cfe393b9a |
| UI-0587 | phone | worker | follow-ups | button | Mark done | 11 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0588 | phone | worker | follow-ups | link | Lakshmi | 7 | PASS | tapped: opened /visit/438999ff-cefd-4e14-bffb-dfbdb3ad4a14 |
| UI-0589 | phone | worker | follow-ups | button | Mark done | 12 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0590 | phone | worker | follow-ups | link | Lakshmi | 8 | PASS | tapped: opened /visit/99bd5a5e-f557-4abf-8013-1f85cd9e47ad |
| UI-0591 | phone | worker | follow-ups | button | Mark done | 13 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0592 | phone | worker | follow-ups | link | Lakshmi | 9 | PASS | tapped: opened /visit/9ccb6496-f811-413b-9c52-228b5866f360 |
| UI-0593 | phone | worker | follow-ups | button | Mark done | 14 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0594 | phone | worker | follow-ups | link | Lakshmi | 10 | PASS | tapped: opened /visit/46284f65-8c4c-456a-8ee0-d5d31e930def |
| UI-0595 | phone | worker | follow-ups | button | Mark done | 15 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0596 | phone | worker | follow-ups | link | Lakshmi (synthetic) | 1 | PASS | tapped: opened /visit/c643dd22-8558-402b-8909-a05bc2739567 |
| UI-0597 | phone | worker | follow-ups | button | Mark done | 16 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0598 | phone | worker | follow-ups | link | Meena (synthetic) | 3 | PASS | tapped: opened /visit/8b329d98-b754-4af8-946f-77d81f44829d |
| UI-0599 | phone | worker | follow-ups | button | Mark done | 17 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0600 | phone | worker | follow-ups | link | Meena (synthetic) | 4 | PASS | tapped: opened /visit/c918cfeb-e2a5-4f91-bef1-e79ce114c3cd |
| UI-0601 | phone | worker | follow-ups | button | Mark done | 18 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0602 | phone | worker | follow-ups | link | Race (synthetic) | 1 | PASS | tapped: opened /visit/45eab555-99d7-41dc-991c-a2ac385e6585 |
| UI-0603 | phone | worker | follow-ups | button | Mark done | 19 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0604 | phone | worker | follow-ups | link | Lakshmi | 11 | PASS | tapped: opened /visit/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0605 | phone | worker | follow-ups | button | Mark done | 20 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0606 | phone | worker | follow-ups | link | Lakshmi | 12 | PASS | tapped: opened /visit/b9434cda-3ae2-497a-b35e-0a56ffdfe9db |
| UI-0607 | phone | worker | follow-ups | button | Mark done | 21 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0608 | phone | worker | follow-ups | link | Lakshmi | 13 | PASS | tapped: opened /visit/27836ece-4902-455e-9212-81bdaea397b9 |
| UI-0609 | phone | worker | follow-ups | button | Mark done | 22 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0610 | phone | worker | follow-ups | link | Lakshmi | 14 | PASS | tapped: opened /visit/6b0e9cbe-5601-47ee-ab49-0b68223fca55 |
| UI-0611 | phone | worker | follow-ups | button | Mark done | 23 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0612 | phone | worker | follow-ups | link | Lakshmi | 15 | PASS | tapped: opened /visit/7d184d4c-3456-4d1a-8024-d262ca3cd775 |
| UI-0613 | phone | worker | follow-ups | button | Mark done | 24 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0614 | phone | worker | follow-ups | link | Lakshmi | 16 | PASS | tapped: opened /visit/f7d03fd1-3b69-4ce7-abea-678b1267307d |
| UI-0615 | phone | worker | follow-ups | button | Mark done | 25 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0616 | phone | worker | follow-ups | link | Lakshmi | 17 | PASS | tapped: opened /visit/69574f90-1d59-470d-8c67-bf5c02f202a5 |
| UI-0617 | phone | worker | follow-ups | button | Mark done | 26 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0618 | phone | worker | follow-ups | link | Lakshmi | 18 | PASS | tapped: opened /visit/88a94b55-8d2e-4474-b83f-1f0cfe393b9a |
| UI-0619 | phone | worker | follow-ups | button | Mark done | 27 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0620 | phone | worker | follow-ups | link | Lakshmi | 19 | PASS | tapped: opened /visit/438999ff-cefd-4e14-bffb-dfbdb3ad4a14 |
| UI-0621 | phone | worker | follow-ups | button | Mark done | 28 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0622 | phone | worker | follow-ups | link | Lakshmi | 20 | PASS | tapped: opened /visit/99bd5a5e-f557-4abf-8013-1f85cd9e47ad |
| UI-0623 | phone | worker | follow-ups | button | Mark done | 29 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0624 | phone | worker | follow-ups | link | Lakshmi | 21 | PASS | tapped: opened /visit/9ccb6496-f811-413b-9c52-228b5866f360 |
| UI-0625 | phone | worker | follow-ups | button | Mark done | 30 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0626 | phone | worker | follow-ups | link | Lakshmi | 22 | PASS | tapped: opened /visit/46284f65-8c4c-456a-8ee0-d5d31e930def |
| UI-0627 | phone | worker | follow-ups | button | Mark done | 31 | NOT TESTED | repeat of UI-0734 (same component; this occurrence not exercised) |
| UI-0628 | phone | worker | follow-ups | tab |   Home | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0629 | phone | worker | follow-ups | tab |   Record | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0630 | phone | worker | follow-ups | tab |   Visits | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0631 | phone | worker | follow-ups | tab |   Follow-ups | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0632 | phone | worker | follow-ups | tab |   Account | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0633 | phone | worker | account | button | Privacy policy | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0634 | phone | worker | account | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0635 | phone | worker | account | button | Delete my account | 1 | PASS | phone flow tests |
| UI-0636 | phone | worker | account | tab |   Home | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0637 | phone | worker | account | tab |   Record | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0638 | phone | worker | account | tab |   Visits | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0639 | phone | worker | account | tab |   Follow-ups | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0640 | phone | worker | account | tab |   Account | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0641 | phone | worker | visit detail | button | Mark done | 1 | PASS | phone flow tests |
| UI-0642 | phone | worker | review | link | Home, back (was "(tabs), back") | 1 | PASS | tapped back: landed on /record; accessible name fixed (UI-A11Y-01), re-checked: "Home, bac |
| UI-0643 | phone | worker | review | textbox | Patient name | 1 | PASS | phone flow tests |
| UI-0644 | phone | worker | review | textbox | Visit date (YYYY-MM-DD) | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0645 | phone | worker | review | radio | Antenatal (pregnancy) | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0646 | phone | worker | review | radio | Postnatal (after delivery) | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0647 | phone | worker | review | radio | Child health | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0648 | phone | worker | review | radio | Immunisation | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0649 | phone | worker | review | radio | General household visit | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0650 | phone | worker | review | radio | Other | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0651 | phone | worker | review | textbox | Detail | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0652 | phone | worker | review | textbox | Value | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0653 | phone | worker | review | radio | Reported by family | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0654 | phone | worker | review | radio | I confirmed it | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0655 | phone | worker | review | button | Remove | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0656 | phone | worker | review | textbox | Detail | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0657 | phone | worker | review | textbox | Value | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0658 | phone | worker | review | radio | Reported by family | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0659 | phone | worker | review | radio | I confirmed it | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0660 | phone | worker | review | button | Remove | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0661 | phone | worker | review | button | Add a detail | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0662 | phone | worker | review | textbox | Task | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0663 | phone | worker | review | textbox | Due date (YYYY-MM-DD) | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0664 | phone | worker | review | button | Save without a date | 1 | PASS | phone flow tests |
| UI-0665 | phone | worker | review | button | Remove | 3 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0666 | phone | worker | review | textbox | Task | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0667 | phone | worker | review | radio | 2026-11-30 | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0668 | phone | worker | review | radio | 2026-12-07 | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0669 | phone | worker | review | textbox | Due date (YYYY-MM-DD) | 2 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0670 | phone | worker | review | button | Save without a date | 2 | NOT TESTED | repeat of UI-0831 (same component; this occurrence not exercised) |
| UI-0671 | phone | worker | review | button | Remove | 4 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0672 | phone | worker | review | button | Add a follow-up | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0673 | phone | worker | review | textbox | Notes | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0674 | phone | worker | review | switch | I have checked these details | 1 | PASS | phone flow tests |
| UI-0675 | phone | worker | review | button | Save visit | 1 | PASS | phone flow tests |
| UI-0676 | phone | worker | account (delete confirm open) | button | Privacy policy | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0677 | phone | worker | account (delete confirm open) | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0678 | phone | worker | account (delete confirm open) | textbox | Enter your password to confirm | 1 | PASS | phone flow tests |
| UI-0679 | phone | worker | account (delete confirm open) | button | Permanently delete account | 1 | PASS | phone flow tests |
| UI-0680 | phone | worker | account (delete confirm open) | button | Cancel | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0681 | phone | worker | account (delete confirm open) | tab |   Home | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0682 | phone | worker | account (delete confirm open) | tab |   Record | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0683 | phone | worker | account (delete confirm open) | tab |   Visits | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0684 | phone | worker | account (delete confirm open) | tab |   Follow-ups | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0685 | phone | worker | account (delete confirm open) | tab |   Account | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
| UI-0686 | phone | supervisor | not-a-worker screen | button | Sign out | 1 | NOT TESTED | discovered and accessible; outcome not exercised by a test |
