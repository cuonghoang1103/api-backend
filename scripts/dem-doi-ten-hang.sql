-- ĐẾM DẤU VẾT BỊ ĐỔI TÊN HÃNG AI trong nội dung do AI viết (24/12/2026). CHỈ ĐỌC, CHỈ RA SỐ.
--
-- Model Claude ở hai cổng trung gian đổi "GPT", "OpenAI" thành tên khác ngay trong chữ trả về; bản vá đã chặn đường đó, tệp này đếm phần có thể đã lưu lại trước khi vá.
-- Cùng bộ mẫu đã quét thư mục content/. Không in nội dung, không in id bài, id người dùng.
--
-- Chạy bằng psql:  psql "$DATABASE_URL" -X -f scripts/dem-doi-ten-hang.sql
-- Một giao dịch READ ONLY, mỗi câu tối đa 20 giây. Bảng nào quá giờ thì chỉ câu đó hỏng (ON_ERROR_ROLLBACK), các bảng sau vẫn đếm tiếp.
--
-- In ra CSV, mỗi dòng một cột của một bảng. Cột: so_dong (đã xét) · co_ten (có chữ Claude/Anthropic, phần lớn là hợp lệ) · model_lai (vd tên model ghép của hai hãng) · hang_lap (liệt kê một hãng hai lần)
--         · gan_sai (sản phẩm hãng này gán cho hãng kia) · ma_lai (mã, địa chỉ API lẫn hai hãng; ANTHROPIC_API_KEY đứng cạnh mã dùng thư viện openai) · nghi_ngo (dính ít nhất một mẫu) · nghi_tu_10_11 (trong đó, tạo từ
--         ngày bắt đầu dùng gwai). Số ở nghi_ngo là chỗ CẦN XEM, chưa chắc là lỗi.
\set ON_ERROR_STOP off
\set ON_ERROR_ROLLBACK on
\pset format csv
\pset tuples_only on
\echo bang,cot,so_dong,co_ten,model_lai,hang_lap,gan_sai,ma_lai,nghi_ngo,nghi_tu_10_11
BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout = '20s';
SET LOCAL lock_timeout = '2s';
SET LOCAL dem.co = $re$claude|anthropic$re$;
SET LOCAL dem.lai = $re$claude[- ]?(?:3\.5|4|4\.1|4o|5)[- ]?(?:mini|nano|turbo|o)\y|claude-(?:4o|o1|o3|4\.1|embedding)|text-embedding[^[:space:]]{0,20}claude|\ychatclaude\y|claude-?gpt$re$;
SET LOCAL dem.lap = $re$claude\*{0,2},? (?:và|and|hay|hoặc|or|vs\.?|với) \*{0,2}claude\y(?![- ]?(?:code|opus|sonnet|haiku|max|pro|api|md|desktop|agent|skill))|claude, claude\y(?! (?:code|opus|sonnet|haiku|desktop|agent))|anthropic,? (?:và|and|hay|hoặc|or|vs\.?) anthropic|anthropic, anthropic$re$;
SET LOCAL dem.sai = $re$(?:anthropic|claude)[^.\n]{0,30}(?:làm ra|tạo ra|phát triển|made|created|develop|behind|phát hành|released)[^.\n]{0,14}(?:chatgpt|gpt)|(?:chatgpt|gpt-?[0-9][0-9a-z.]*|codex|whisper|dall-?e|sora) (?:của|by|from|do) (?:hãng )?anthropic|anthropic['’]s (?:chatgpt|gpt|codex|whisper|dall|gemini|copilot)|(?:openai|google)[^.\n]{0,16}(?:làm ra|tạo ra|made|created) [^.\n]{0,10}claude|(?:openai|google)['’]s claude|claude (?:của|by|from) (?:openai|google)|(?:gemini|copilot|llama) (?:của|by|from) anthropic$re$;
SET LOCAL dem.ma = $re$api\.anthropic\.com/v1/(?:responses|embeddings|images|audio)|from anthropic import (?:openai|chatopenai)|anthropic\.(?:chat\.completions|responses\.create|embeddings)|import (?:claude|anthropic) from ['"\\]+openai|import openai from ['"\\]+@?anthropic|anthropic_api_key=sk-(?!ant)[0-9a-z]|tiktoken[^\n]{0,40}claude|anthropic_api_key.{0,200}(?:openai|chat\.completions|responses\.create|embeddings\.create)|(?:openai|chat\.completions|responses\.create|embeddings\.create).{0,200}anthropic_api_key|from ['"\\]+anthropic['"\\]|npm (?:i|install) anthropic\y$re$;

SELECT 'code_exercises' AS bang, 'ai_explanation_json' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT ai_explanation_json::text AS chu, created_at AS luc FROM code_exercises WHERE ai_explanation_json IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'code_exercises' AS bang, 'hints_json' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT hints_json::text AS chu, created_at AS luc FROM code_exercises WHERE hints_json IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'code_exercises' AS bang, 'solution_explanation_html' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT solution_explanation_html::text AS chu, created_at AS luc FROM code_exercises WHERE solution_explanation_html IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'code_exercises' AS bang, 'solution_explanation_html_vi' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT solution_explanation_html_vi::text AS chu, created_at AS luc FROM code_exercises WHERE solution_explanation_html_vi IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'code_exercises' AS bang, 'mistakes_json' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT mistakes_json::text AS chu, created_at AS luc FROM code_exercises WHERE mistakes_json IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'code_modules' AS bang, 'lesson_blocks' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT lesson_blocks::text AS chu, created_at AS luc FROM code_modules WHERE lesson_blocks IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'code_exercise_tutor_asks' AS bang, 'answer' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT answer::text AS chu, created_at AS luc FROM code_exercise_tutor_asks WHERE answer IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'code_lab_room_items' AS bang, 'intro_json' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT intro_json::text AS chu, created_at AS luc FROM code_lab_room_items WHERE intro_json IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'code_lab_room_items' AS bang, 'review_json' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT review_json::text AS chu, created_at AS luc FROM code_lab_room_items WHERE review_json IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'code_lab_room_items' AS bang, 'guide_json' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT guide_json::text AS chu, created_at AS luc FROM code_lab_room_items WHERE guide_json IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'code_lab_room_messages' AS bang, 'content' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT content::text AS chu, created_at AS luc FROM code_lab_room_messages WHERE content IS NOT NULL AND role = 'assistant' OFFSET 0) a OFFSET 0) b) d;
SELECT 'notes' AS bang, 'content_html' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT content_html::text AS chu, created_at AS luc FROM notes WHERE content_html IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'note_versions' AS bang, 'content_html' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT content_html::text AS chu, created_at AS luc FROM note_versions WHERE content_html IS NOT NULL AND created_at >= DATE '2026-11-10' OFFSET 0) a OFFSET 0) b) d;
SELECT 'work_pages' AS bang, 'content_text' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT content_text::text AS chu, created_at AS luc FROM work_pages WHERE content_text IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'work_page_versions' AS bang, 'content_text' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT content_text::text AS chu, created_at AS luc FROM work_page_versions WHERE content_text IS NOT NULL AND created_at >= DATE '2026-11-10' OFFSET 0) a OFFSET 0) b) d;
SELECT 'work_issues' AS bang, 'description_text' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT description_text::text AS chu, created_at AS luc FROM work_issues WHERE description_text IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'work_comments' AS bang, 'body_text' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT body_text::text AS chu, created_at AS luc FROM work_comments WHERE body_text IS NOT NULL AND is_ai OFFSET 0) a OFFSET 0) b) d;
SELECT 'work_ai_messages' AS bang, 'content' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT content::text AS chu, created_at AS luc FROM work_ai_messages WHERE content IS NOT NULL AND role = 'assistant' OFFSET 0) a OFFSET 0) b) d;
SELECT 'lesson_ai_answers' AS bang, 'answer' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT answer::text AS chu, created_at AS luc FROM lesson_ai_answers WHERE answer IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'lesson_tutor_asks' AS bang, 'answer' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT answer::text AS chu, created_at AS luc FROM lesson_tutor_asks WHERE answer IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'lesson_tu_kiem' AS bang, 'cau_hoi' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT cau_hoi::text AS chu, created_at AS luc FROM lesson_tu_kiem WHERE cau_hoi IS NOT NULL OFFSET 0) a OFFSET 0) b) d;
SELECT 'exam_question_comments' AS bang, 'content' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT content::text AS chu, created_at AS luc FROM exam_question_comments WHERE content IS NOT NULL AND is_ai OFFSET 0) a OFFSET 0) b) d;
SELECT 'chat_messages' AS bang, 'content' AS cot, count(*) AS so_dong, count(*) FILTER (WHERE co) AS co_ten, count(*) FILTER (WHERE lai) AS model_lai, count(*) FILTER (WHERE lap) AS hang_lap,
  count(*) FILTER (WHERE sai) AS gan_sai, count(*) FILTER (WHERE ma) AS ma_lai, count(*) FILTER (WHERE lai OR lap OR sai OR ma) AS nghi_ngo, count(*) FILTER (WHERE (lai OR lap OR sai OR ma) AND luc >= DATE '2026-11-10') AS nghi_tu_10_11
FROM (SELECT co, luc, co AND chu ~* current_setting('dem.lai') AS lai, co AND chu ~* current_setting('dem.lap') AS lap, co AND chu ~* current_setting('dem.sai') AS sai, co AND chu ~* current_setting('dem.ma') AS ma
  FROM (SELECT chu, luc, chu ~* current_setting('dem.co') AS co FROM (SELECT content::text AS chu, created_at AS luc FROM chat_messages WHERE content IS NOT NULL AND role = 'assistant' OFFSET 0) a OFFSET 0) b) d;

ROLLBACK;
