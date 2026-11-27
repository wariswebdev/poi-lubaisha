# Source-data audit

## What was inspected

| Workbook | Worksheet | Data rows | Columns | Audit result |
|---|---|---:|---:|---|
| `Cleaned DataSet POML MASTER.xlsx` | `Standardized Tally` | 411 | 69 | Analysis source. 68 named columns plus one completely empty column. All 13 POI v1 items are present and complete. |
| `Cleaned DataSet POML MASTER.xlsx` | `Form Responses 2` | 60 | 13 | Short English form. No POI item set; not index-eligible. |
| `Cleaned DataSet POML MASTER.xlsx` | `Form Responses 1` | 43 | 13 | Short Urdu form. No POI item set; not index-eligible. |
| `Cleaned DataSet POML.xlsx` | `Tally Responses` | 411 | 70 | Mixed schemas and misaligned records; not used for scoring. |
| `Raw Dataset POML.xlsx` | `Tally Responses` | 411 | 70 | Same structural problem as the non-master cleaned tally; not used for scoring. |
| `Cleaned DataSet POML.xlsx`, `Raw Dataset POML.xlsx` | `Form Responses 2`, `Form Responses 1` | 60, 43 | 13 each | The same two short forms, with whitespace and header-format variations. |

The POI report explicitly defines the analytical sample as the 411 complete
Standardized Tally responses. Across the three forms there are 514 responses;
the 60 English and 43 Urdu short-form responses are outside POI scoring and
the report's index analyses.

## POI scores and methodology discrepancy

None of the spreadsheets contains a POI total-score or dimension-score column.
The master tally has all 13 index inputs, with **no missing values in any of
those scoring fields**. Applying the scoring in `POI.pdf` gives:

| Measure | Recomputed | POI report |
|---|---:|---:|
| Mean POI | 44.83 | 44.8 |
| Median POI | 43.77 | 43.8 |
| Standard deviation | 18.2 | 18.2 |
| Minimum / maximum | 3.12 / 96.65 | 3.1 / 96.7 |
| Technology Access | 56.56 | 56.6 |
| Digital Learning Engagement | 53.50 | 53.5 |
| Mentorship & Guidance | 30.20 | 30.2 |
| Opportunity Access & Awareness | 39.05 | 39.1 |

The matches are to the report's published rounding. The methodology is **13
items in four dimensions**, each dimension weighted 25%. Technology Access
weights laptop access, internet reliability, personal-device Likert response,
and hours online at 2:2:2:1. Other dimension items are equally weighted. Items
map to 0–100; there is no imputation.

This conflicts with the project brief's proposed five 20-point pillars.
Because the report calls POI v1 frozen, the dashboard implements and labels the
published four-dimension v1 instead of silently creating a different index.
The requested five score bands are provided as display-only groupings; the
methodology report does not define or validate them.

## Standardized Tally schema

Types below are the Excel cell-value types in the cleaned master workbook:
`number` means Excel numeric, `text` string, `boolean` true/false, and `date`
an Excel date/time. Missing is the count of blank cells among 411 responses.
Column order and names are preserved from the worksheet.

| # | Exact header | Type(s) | Missing |
|---:|---|---|---:|
| 1 | `Age` | number | 0 |
| 2 | `Gender` | text | 0 |
| 3 | `Province` | text | 0 |
| 4 | `City or Town` | text | 0 |
| 5 | `Community Setting` | text | 0 |
| 6 | `Current Education Level` | text | 0 |
| 7 | `Type of Institution` | text | 0 |
| 8 | `Household Monthly Income` | text | 0 |
| 9 | `Highest Parental Education` | text | 0 |
| 10 | `Are you a first-generation university student?` | text | 0 |
| 11 | `Which devices do you personally use for your studies?` | text | 0 |
| 12 | `Which devices do you personally use for your studies? (Smartphone)` | boolean | 0 |
| 13 | `Which devices do you personally use for your studies? (Laptop/Desktop Computer)` | boolean | 0 |
| 14 | `Which devices do you personally use for your studies? (Tablet)` | boolean | 0 |
| 15 | `Which devices do you personally use for your studies? (None)` | boolean | 0 |
| 16 | `How would you rate the reliability of your internet access?` | text | 0 |
| 17 | `How many hours of internet access do you have per day (on average)?` | text | 0 |
| 18 | `What is your primary source of internet?` | text | 0 |
| 19 | `How often do you use AI tools (e.g., ChatGPT, Gemini, etc.) for learning or work?` | text | 0 |
| 20 | `What are your main purposes for using AI?` | text | 86 |
| 21 | `What are your main purposes for using AI? (Studying/Learning assistance)` | boolean | 0 |
| 22 | `What are your main purposes for using AI? (Writing/Drafting assignments)` | boolean | 0 |
| 23 | `What are your main purposes for using AI? (Coding/Technical help)` | boolean | 0 |
| 24 | `What are your main purposes for using AI? (Career research/Advice)` | boolean | 0 |
| 25 | `What are your main purposes for using AI? (Other)` | boolean | 0 |
| 26 | `Which online educational resources do you frequently use?` | text | 0 |
| 27 | `Which online educational resources do you frequently use? (YouTube educational channels)` | boolean | 0 |
| 28 | `Which online educational resources do you frequently use? (Coursera/Udemy/edX/etc.)` | boolean | 0 |
| 29 | `Which online educational resources do you frequently use? (Khan Academy)` | boolean | 0 |
| 30 | `Which online educational resources do you frequently use? (University Portals/Library resources)` | boolean | 0 |
| 31 | `Which online educational resources do you frequently use? (None of the above)` | boolean | 0 |
| 32 | `Do you currently have a mentor or career guide?` | text | 0 |
| 33 | `What is your primary source of career advice?` | text | 0 |
| 34 | `How many professionals in your field can you contact for guidance?` | number, date, text | 0 |
| 35 | `Have you ever felt you missed an opportunity (scholarship, job, etc.) because of your technology access, finances, or geography?` | text | 0 |
| 36 | `If you answered "Yes" above, please briefly describe your experience.` | text | 215 |
| 37 | `Which career or profession do you currently aspire to pursue?` | text | 0 |
| 38 | `How confident are you that your current environment provides the resources needed to pursue this career?` | number | 0 |
| 39 | `If financial resources, educational access, and location were not barriers, would your career aspiration change?` | text | 0 |
| 40 | `If yes, what career would you most like to pursue?` | text | 198 |
| 41 | `What are the biggest barriers preventing your success?` | text | 7 |
| 42 | `What are the biggest barriers preventing your success? (Internet access)` | boolean | 0 |
| 43 | `What are the biggest barriers preventing your success? (Financial constraints)` | boolean | 0 |
| 44 | `What are the biggest barriers preventing your success? (Lack of mentorship)` | boolean | 0 |
| 45 | `What are the biggest barriers preventing your success? (School quality)` | boolean | 0 |
| 46 | `What are the biggest barriers preventing your success? (Transportation)` | boolean | 0 |
| 47 | `What are the biggest barriers preventing your success? (Language barriers)` | boolean | 0 |
| 48 | `What are the biggest barriers preventing your success? (Family expectations)` | boolean | 0 |
| 49 | `What are the biggest barriers preventing your success? (Lack of technology)` | boolean | 0 |
| 50 | `What are the biggest barriers preventing your success? (Lack of exposure)` | boolean | 0 |
| 51 | `What are the biggest barriers preventing your success? (Other)` | boolean | 0 |
| 52 | `I have reliable internet whenever I need it.` | text | 0 |
| 53 | `I have access to a personal device for studying.` | text | 0 |
| 54 | `I know where to find quality educational resources online.` | text | 0 |
| 55 | `AI tools have improved my learning.` | text | 0 |
| 56 | `I feel confident using technology to learn new skills.` | text | 0 |
| 57 | `I have teachers or mentors who encourage my ambitions.` | text | 0 |
| 58 | `Students in my community have equal educational opportunities.` | text | 0 |
| 59 | `I know how to access scholarships, internships, competitions, and research opportunities.` | text | 0 |
| 60 | `Technology gives me opportunities I otherwise would not have.` | text | 0 |
| 61 | `I feel optimistic about my educational and career future.` | text | 0 |
| 62 | `If you could improve one thing about education or technology access in your community, what would it be?` | text | 0 |
| 63 | `Is there anything else you'd like us to know about your educational journey?` | text | 63 |
| 64 | `Are you currently a university student?` | text | 0 |
| 65 | `Would you be interested in participating in a compensated follow-up interview?Incentives include: Monetary compensation, a participation certificate, and early access to future Opportunity Mapping Lab initiatives.` | text | 0 |
| 66 | `Email Address` | text | 343 |
| 67 | `City of University` | text | 178 |
| 68 | `Response Source` | text | 0 |
| 69 | *(empty header)* | empty | 411 |

### Short-form worksheet headers

The English `Form Responses 2` worksheet has these 13 columns; all 60 rows
contain a timestamp and text response for every question:

1. `Timestamp`
2. `1. Which best describes you?`
3. `2. How would you describe your access to education, internet and technology?`
4. `3. Do you think young people in Pakistan have enough opportunities to succeed?`
5. `4. If a young person already has good education, internet and basic financial support, what do you think holds them back the most?`
6. `5. What do you think is the biggest weakness of education in Pakistan?`
7. `6. How often do you see young people around you doing things outside their normal studies or jobs? For example: building something, starting a business, doing research, entering competitions, creating projects, etc.`
8. `7. What do you think young people need most to do something ambitious?`
9. `8. Do you think young people in Pakistan are encouraged to take risks and try new things?`
10. `9. What do you think stops people from trying something ambitious?`
11. `10. Why do you think many talented Pakistanis choose to leave the country?`
12. `11. If you could change one thing about Pakistan's education or opportunity system, what would you change?`
13. `12. In your opinion, what is the biggest reason Pakistan is not producing enough globally successful companies, researchers or innovators?`

The Urdu `Form Responses 1` worksheet also has 13 columns, with no blank
responses (all text apart from timestamps):

In the header list below, `\n` denotes a line break stored inside an Excel
column heading.

1. `Timestamp`
2. `1. آپ کی عمر کیا ہے؟`
3. `2. آپ اس وقت کیا کر رہے ہیں؟`
4. `3. آپ کہاں رہتے ہیں؟\nاپنے شہر یا گاؤں کا نام لکھیں۔`
5. `4. آپ کے گھر میں انٹرنیٹ کیسے چلتا ہے؟`
6. `5. کیا آپ کے پاس اپنا موبائل فون ہے؟`
7. `6. اگر آپ کو پڑھائی کے لیے انٹرنیٹ چاہیے ہو تو کیا آپ آسانی سے استعمال کر سکتے ہیں؟`
8. `7. آپ انٹرنیٹ زیادہ تر کس لیے استعمال کرتے ہیں؟\nایک سے زیادہ جواب دے سکتے ہیں۔`
9. `۸۔ کیا آپ نے کبھی چیٹ جی پی ٹی یا کوئی اور مصنوعی ذہانت (اے آئی) استعمال کی ہے؟`
10. `9. اگر آپ کو پڑھائی یا مستقبل کے کام کے بارے میں مدد چاہیے ہو تو آپ کس سے پوچھتے ہیں؟ ایک سے زیادہ جواب دے سکتے ہیں۔`
11. `10. آپ کے علاقے میں طلبہ کے لیے اچھے مواقع کتنے ہیں؟ مثلاً اسکالرشپ، مقابلے، ٹریننگ، انٹرن شپ یا تحقیق کے مواقع۔`
12. `11. اگر آپ کو کوئی اچھا موقع ملے، مثلاً اسکالرشپ یا ٹریننگ، تو کیا آپ اس کے لیے درخواست دے سکتے ہیں؟`
13. `12. آپ کے لیے اچھی تعلیم یا اچھا کیریئر حاصل کرنے میں سب سے بڑی مشکل کیا ہے؟`

Raw and cleaned copies have surrounding-space and line-break variations in
some headers. Neither short form includes the POI v1 scoring questions.

## Dirty values, omissions and exclusions

- The contactable-professionals answer in the master tally is nonblank but
  mixed-type: 250 numbers, 156 Excel dates and 5 text values. The report
  excludes it because range responses were converted to dates and answer
  options were merged. It is not scored.
- The income labels include `Above 100,000` (17 responses), which overlaps
  other brackets, and `Prefer not to say` (19). Both are excluded from income
  group comparisons, but those respondents remain in the full-sample POI.
  The five comparable income groups total 375 responses; the `Above 500,000`
  group combines 20, 3 and 1 responses from separate upper brackets.
- The two 70-column `Tally Responses` sheets have a mixed-schema boundary:
  the first 111 rows use the original header layout; the subsequent 300
  records use an alternate layout and are shifted under those headers. For
  example, the `Respondent ID` column contains gender values in that section,
  numeric internet hours were converted to dates, and later fields contain
  unrelated answer types. They are unsuitable for direct analysis.
- The master tally includes email addresses in 68 rows, long personal
  narratives, and open-ended text. This dashboard's 23-column CSV is a
  de-identified analytical extract: it excludes email, respondent/submission
  IDs, timestamps, ages, gender, free text, interview interest and the
  corrupted contactable-professionals field. It keeps only score inputs and
  dashboard groupings.
- The dashboard source data has 411 rows. In the source master, 7 barrier
  answers, 63 optional journey narratives, 86 AI-purpose answers, 178
  university-city answers, and 343 email addresses are blank. None of those
  blanks are POI scoring inputs. One nonblank university-city value is
  `Nill`; it is excluded from university-city reach.
- Source reports describe the setting category as “Peri-urban”; the master
  workbook spells it `Semi-Urban`. The dashboard preserves the workbook value.
- The source instrument has no “Monthly” AI-use response; the actual options
  are Daily, Weekly, Occasionally and Never.

## Aggregate checks against the cleaned master

- 46 distinct city/town values; five institution-type categories.
- 233 nonblank university-city responses, including one `Nill`; 41 distinct
  university-city values after excluding that entry.
- Community-setting counts: Urban 231, Semi-Urban 93, Rural 87.
- AI-use counts: Occasionally 229, Never 88, Daily 48, Weekly 46.
- Recomputed average POI by setting: Urban 52.15, Semi-Urban 39.25, Rural
  31.36. The POI report calls Semi-Urban “Peri-urban” and reports 39.26;
  that 0.01 difference is rounding in the source calculations.
- Recomputed mean POI by comparable income band: below 20,000 = 32.12;
  20,000–50,000 = 41.53; 50,000–100,000 = 42.53; 100,000–500,000 = 52.97;
  above 500,000 = 61.32.

These are descriptive statistics for a convenience sample, not national
estimates or causal effects. Small subgroup counts should be interpreted with
caution.

## Dashboard-reference comparison

`POI_Dashboard.pdf` and `Sloppy dashboard.pdf` each contain three image-based
pages and no extractable text. Their embedded large dashboard images have
matching SHA-256 hashes, so the two supplied PDFs show the same dashboard
content despite different file names and metadata. The screenshot includes
response breakdowns and a methodology/data-quality section, which informed
this dashboard. It also includes a filtered row-level data preview; that
element is intentionally omitted because the source workbook contains
personally identifying and sensitive free-text fields.
The dashboard suppresses categorical cells with fewer than five responses and
hides individual scatter points for filtered samples below ten respondents.
