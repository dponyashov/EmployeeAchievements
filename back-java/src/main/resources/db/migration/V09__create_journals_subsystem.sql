CREATE TABLE IF NOT EXISTS public.t_journals (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(100) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    requires_approval BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    fields_schema_json TEXT NOT NULL DEFAULT '[]',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.t_journal_records (
    id BIGSERIAL PRIMARY KEY,
    journal_id BIGINT NOT NULL REFERENCES public.t_journals(id) ON DELETE CASCADE,
    record_date DATE NOT NULL DEFAULT CURRENT_DATE,
    author_profile_id BIGINT NOT NULL REFERENCES public.t_profiles(id),
    data_json TEXT NOT NULL DEFAULT '{}',
    is_approved BOOLEAN NOT NULL DEFAULT FALSE,
    approvers_json TEXT NOT NULL DEFAULT '[]',
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);


CREATE INDEX IF NOT EXISTS idx_journal_records_journal_date
    ON public.t_journal_records(journal_id, record_date DESC);

-- Предустановленный пример журнала командировок (business-trip) для быстрого старта
INSERT INTO public.t_journals (code, title, description, requires_approval, is_active, fields_schema_json)
SELECT
    'business-trip',
    'Журнал командировок',
    'Регистрация служебных командировок сотрудников',
    TRUE,
    TRUE,
    '[{"key":"employee","label":"Сотрудник","dataType":"string","editorType":"select","required":true,"selectSource":{"mode":"directory","endpoint":"/directory/profile","valueField":"id","labelField":"lastName"}},{"key":"destination","label":"Пункт назначения","dataType":"string","editorType":"text","required":true,"validation":{"minLength":2,"maxLength":150}},{"key":"purpose","label":"Цель поездки","dataType":"string","editorType":"textarea","required":true,"validation":{"minLength":5,"maxLength":500}},{"key":"transport","label":"Транспорт","dataType":"string","editorType":"select","required":true,"selectSource":{"mode":"static","options":[{"value":"plane","label":"Авиа"},{"value":"train","label":"Ж/Д"},{"value":"car","label":"Автомобиль"}]}},{"key":"advanceRequired","label":"Требуется аванс","dataType":"boolean","editorType":"checkbox","required":false}]'
WHERE NOT EXISTS (SELECT 1 FROM public.t_journals WHERE code = 'business-trip');
