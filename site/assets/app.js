/* Gym tracker — frontend. Plain JS, no build step. Talks only to /api.ashx (or the mock on localhost). */
(function () {
  'use strict';

  // ===================================================================== i18n
  var T = {
    tr: {
      tab_log: 'Antrenman', tab_history: 'Geçmiş', tab_stats: 'İstatistik', tab_export: 'Araçlar',
      title_log: 'Antrenman', title_history: 'Geçmiş', title_stats: 'İstatistik', title_export: 'Araçlar', sec_claude: 'Claude’a gönder', sec_claude_help: 'Seçtiğin antrenmanları ve sorunu kopyalayıp Claude sohbetine yapıştır.', sec_data: 'Veri', sec_data_help: 'Tüm verilerinin yedeğini indir ya da bir içe aktarma dosyası yükle.',
      last_workout: 'Son antrenman: {name}, {when}', no_workouts: 'Henüz antrenman yok.',
      today: 'bugün', yesterday: 'dün', days_ago: '{n} gün önce', in_days: '{n} gün sonra',
      custom_workout: 'Özel antrenman', template_optional: 'Şablon (isteğe bağlı)', suggested: 'sıradaki',
      no_templates: 'Henüz şablon yok.',
      date: 'Tarih', body_weight: 'Kilo (kg)', start_workout: 'Antrenmanı başlat',
      started_at: '{time} başladı', last_time: 'Son', next_time: 'Hedef', comment: 'Yorum', next_time_ph: 'Bir dahaki sefere hedef',
      comment_ph: 'Nasıl geçti?', kg: 'kg', reps: 'tekrar', sec: 'sn', form: 'form',
      add_set: '+ Set', set_note_ph: 'Bu set için not', remove_set: 'Seti sil', more: 'Daha fazla',
      form_broke: 'Form bozuldu', move_up: 'Yukarı taşı', move_down: 'Aşağı taşı', remove_ex: 'Hareketi çıkar',
      add_exercise: 'Hareket ekle', add_exercise_ph: 'Hareket adı', add: 'Ekle',
      kind_0: 'Ağırlık + tekrar', kind_1: 'Sadece tekrar', kind_2: 'Süre',
      session_comment: 'Antrenman yorumu', save_workout: 'Kaydet', discard: 'Antrenmanı sil',
      discard_q: 'Bu antrenman kaydedilmeden silinsin mi?', yes_discard: 'Evet, sil', cancel: 'Vazgeç',
      saved: 'Kaydedildi', saved_offline: 'Bağlantı yok — telefonda saklandı, bağlantı gelince gönderilecek.',
      not_synced: '{n} antrenman henüz gönderilmedi.', retry: 'Tekrar dene', synced: 'Bekleyen antrenmanlar gönderildi',
      save_as_template: 'Şablon olarak kaydet', template_name: 'Şablon adı', save: 'Kaydet',
      just_saved_custom: 'Özel antrenman kaydedildi. Şablon olarak saklamak ister misin?', dismiss: 'Kapat',
      nothing_to_save: 'Kaydedilecek set yok. En az bir sete tekrar ya da süre gir.',
      bad_number: '“{v}” bir sayı değil.', editing: 'Düzenleniyor', back: '← Geri',
      history_empty: 'Henüz kayıtlı antrenman yok.', load_more: 'Daha fazla yükle', edit: 'Düzenle', delete: 'Sil',
      delete_q: 'Bu antrenman kalıcı olarak silinsin mi?', yes_delete: 'Evet, sil', deleted: 'Silindi',
      min: 'dk', duration: 'Süre', exercise_history: 'Hareket geçmişi', exhist_empty: 'Bu hareket henüz yapılmadı.',
      stats_totals: 'Toplamlar', this_week: 'Bu hafta', this_month: 'Bu ay', all_time: 'Toplam',
      per_week: 'Haftalık ortalama (son 4 hafta)', avg_duration: 'Ortalama süre',
      stats_bw: 'Kilo', latest: 'Son', change_30: '30 günlük değişim', stats_exercises: 'Hareketler',
      col_exercise: 'Hareket', col_sessions: 'Kez', col_weight: 'İlk → son', col_best: 'En iyi', col_last: 'Son',
      stats_empty: 'İstatistik için önce birkaç antrenman kaydet.',
      range: 'Aralık', since_last: 'Son dışa aktarımdan beri', last_one: 'Son antrenman', d7: '7 gün', d14: '14 gün', d30: '30 gün', custom: 'Özel',
      from: 'Başlangıç', to: 'Bitiş', question: 'Claude’a sorun / yorumun', question_ph: 'Örn. ilerlememe bakar mısın?',
      copy: 'Claude için kopyala', copied: 'Kopyalandı', copy_failed: 'Kopyalanamadı — metni seçip elle kopyala.',
      preview: 'Önizleme', no_export: 'Bu aralıkta antrenman yok.', last_export: 'Son dışa aktarım: {when}', never_exported: 'Daha önce dışa aktarılmadı.',
      backup: 'Yedeği indir (JSON)', settings: 'Ayarlar', devices: 'Cihazlar', this_device: 'bu cihaz', last_seen: 'son görülme {when}',
      remove: 'Kaldır', remove_device_q: 'Bu cihazın erişimi kaldırılsın mı?', remove_self_q: 'Bu cihazın kendisi. Kaldırırsan erişimin kapanır. Emin misin?',
      exercises: 'Hareketler', new_exercise: '+ Yeni hareket', name: 'Ad', kind: 'Tür', aliases: 'Diğer adlar (virgülle)', archived: 'Arşivde',
      templates: 'Şablonlar', new_template: '+ Yeni şablon', template_exercises: 'Hareketler', delete_template: 'Şablonu sil',
      delete_template_q: 'Şablon silinsin mi? Geçmiş antrenmanlar etkilenmez.', no_exercises_yet: 'Henüz hareket yok.',
      not_enrolled: 'Bu cihaz kayıtlı değil.', error: 'Hata: {msg}', offline: 'Bağlantı yok.', loading: 'Yükleniyor…',
      form_mark: '* = form bozuldu',
      ex_log_title: '# Antrenman günlüğü — {from} – {to} ({n} antrenman)', ex_duration: 'Süre: {n} dk', ex_bw: 'Kilo: {n} kg',
      ex_next: 'hedef', ex_comment: 'yorum', ex_session: 'Antrenman yorumu', ex_question: 'Sorum / yorumum:',
      mock_mode: 'Deneme modu: uydurma veriler, sunucu yok.',
      finish_first: 'Önce açık antrenmanı kaydet ya da sil.',
      auth_login_title: 'Giriş yap', username: 'Kullanıcı adı', pin: 'PIN (4 rakam)', pin_again: 'PIN tekrar', login_btn: 'Giriş yap',
      login_note: 'Hesabın yoksa sana gönderilen davet bağlantısını aç.',
      reg_title: 'Hoş geldin', reg_help: 'Bir kullanıcı adı ve 4 haneli bir PIN seç. Bu cihaz bir daha sormaz; PIN sadece yeni bir cihazda giriş için gerekir — bir yere not et.',
      reg_btn: 'Hesabı oluştur', setup_title: 'Kullanıcı adını ve PIN’ini seç',
      setup_help: 'Tüm verilerin olduğu gibi kalır. PIN sadece yeni bir cihazda giriş için gerekir — bir yere not et.', setup_btn: 'Kaydet',
      user_taken: 'Bu kullanıcı adı alınmış.', user_bad: '3–24 karakter: harf, rakam, nokta, alt çizgi, tire.', user_ok: 'Uygun',
      pin_bad: 'PIN tam olarak 4 rakam olmalı.', pin_mismatch: 'PIN’ler aynı değil.',
      dev_title: 'Bu cihazda giriş yap', dev_help: 'Bu bağlantı bu cihazı “{u}” hesabına bağlar. Bir kez kullanılabilir.', dev_btn: '“{u}” olarak devam et',
      link_invalid: 'Bu bağlantı artık geçerli değil (kullanılmış ya da süresi dolmuş).', to_login: 'Giriş ekranına git',
      welcome_title: 'Başlangıç', prog_title: 'Bir başlangıç programı seç', prog_help: 'Program şablonlara dönüşür; sonra istediğin gibi değiştirebilirsin.',
      prog_full: 'Tüm vücut (haftada 3)', prog_ul: 'Üst / alt vücut (haftada 4)', prog_ppl: 'İtiş / Çekiş / Bacak', prog_cal: 'Başlangıç kalistenik', prog_none: 'Boş başla',
      hist_title: 'Eski antrenmanların var mı?', hist_help: 'Notlarını bir yapay zekâ sohbetiyle dönüştürüp buraya aktarabilirsin.',
      hist_now: 'Şimdi aktar', hist_later: 'Sonra (Araçlar → Veri)', welcome_go: 'Başla',
      sec_account: 'Hesap', logged_in_as: '{u} olarak giriş yapıldı', change_pin: 'PIN’i değiştir', new_pin: 'Yeni PIN', pin_changed: 'PIN değiştirildi',
      add_device: 'Başka bir cihaz ekle', add_device_help: 'Bu bağlantıyı diğer cihazda aç. 24 saat geçerli, tek kullanımlık.',
      copy_link: 'Bağlantıyı kopyala', link_copied: 'Bağlantı kopyalandı', valid_until: '{when} kadar geçerli',
      sessions: 'Giriş yapılmış cihazlar', logout: 'Çıkış yap', logout_all: 'Her yerden çıkış yap', logout_all_q: 'Bu cihaz dahil tüm cihazlardan çıkış yapılsın mı?', logout_q: 'Bu cihazda çıkış yapılsın mı? Tekrar girmek için kullanıcı adın ve PIN’in gerekecek.',
      sec_users: 'Kullanıcılar', invite_btn: '+ Davet bağlantısı', invite_help: 'Bağlantıyı davet ettiğin kişiye gönder. 7 gün geçerli, tek kullanımlık.',
      pending_invites: 'Bekleyen davetler', revoke: 'İptal et', no_username: '(kullanıcı adı seçilmedi)', owner_tag: 'sahip', user_workouts: '{n} antrenman', login_wrong: 'Kullanıcı adı ya da PIN yanlış.', make_template: 'Bunu şablon yap', update_template: '“{name}” şablonunu güncelle', tpl_diff_order: 'sıra değişti', tpl_diff_added: 'eklenecek: {names}', tpl_diff_removed: 'çıkarılacak: {names}', tpl_updated: '“{name}” şablonu güncellendi', tpl_create: 'Şablonu oluştur', make_template_help: 'Bu antrenmandaki hareketler yeni bir şablon olur; bu antrenman da o şablonla kaydedilir.', tpl_made: '“{name}” şablonu oluşturuldu', tpl_name_taken: 'Bu isimde bir şablon zaten var.', ai_in_n: '{n} antrenmanda', ai_keep_each: 'Her birini ayrı, kendi hareketim olarak bırak', login_locked: 'Çok fazla yanlış PIN. {n} dakika sonra tekrar dene.',
      locked_warn: 'Çok fazla yanlış PIN denemesi', unlock: 'Kilidi aç', recovery: 'Kurtarma bağlantısı',
      recovery_help: 'Bu bağlantıyı {u} kişisine gönder: yeni cihazında hesabına girer. 7 gün geçerli.', created: 'oluşturuldu {when}',
      ai_import: 'Geçmişini içe aktar (yapay zekâ ile)', restore_title: 'Dosyadan içe aktar', ai_title: 'Geçmişini içe aktar',
      ai_step1: '1. Bu metni kopyala', ai_step1_help: 'Claude, ChatGPT ya da başka bir sohbet botuna yapıştır, altına da eski antrenman notlarını ekle.',
      copy_prompt: 'Metni kopyala', ai_step2: '2. Botun cevabını buraya yapıştır', ai_check: 'Kontrol et',
      ai_bad: 'Cevapta geçerli veri bulunamadı. Botun verdiği kod bloğunun tamamını yapıştır.', ai_step3: '3. Kontrol et ve içe aktar',
      ai_summary: '{n} antrenman, {s} set · {from} – {to}', ai_warnings: 'Botun notları', ai_skipped: '{n} geçersiz kayıt atlandı',
      ai_mapping: 'Hareket eşleştirme', ai_mapping_help: 'Her ismin hangi harekete eşlendiğine bak; yanlışsa değiştir.',
      ai_keep: 'Kendi hareketim olarak tut', ai_own_new: 'yeni hareket', change: 'Değiştir', ai_sample: 'Örnek antrenmanlar',
      ai_import_btn: '{n} antrenmanı içe aktar', ai_done: '{w} antrenman eklendi, {k} zaten vardı.', ai_guess: 'tahmin',
      pick_ph: 'Hareket ara (örn. lat, şınav, rdl)', yours: 'seninki', new_custom: 'Yeni hareket ekle: “{q}”', no_match: 'Eşleşme yok.',
      bw_saved: 'Kilo kaydedildi', bw_history: 'Kilo geçmişi', bw_add: 'Kilo ekle', bw_none: 'Henüz kilo kaydı yok.',
      import_title: 'İçe aktar', import_help: 'Bir içe aktarma dosyası (.json) seç. İki kez yüklemek kopya oluşturmaz.',
      import_btn: 'İçe aktar', import_choose: 'Önce bir dosya seç.', import_bad: 'Dosya okunamadı: geçerli bir JSON değil.',
      import_done: '{w} antrenman, {s} set, {e} hareket, {t} şablon eklendi. {k} antrenman zaten vardı.'
    },
    en: {
      tab_log: 'Log', tab_history: 'History', tab_stats: 'Stats', tab_export: 'Tools',
      title_log: 'Workout', title_history: 'History', title_stats: 'Stats', title_export: 'Tools', sec_claude: 'Send to Claude', sec_claude_help: 'Copy the chosen workouts and your question, then paste them into a Claude chat.', sec_data: 'Data', sec_data_help: 'Download a backup of all your data, or load an import file.',
      last_workout: 'Last workout: {name}, {when}', no_workouts: 'No workouts yet.',
      today: 'today', yesterday: 'yesterday', days_ago: '{n} days ago', in_days: 'in {n} days',
      custom_workout: 'Custom workout', template_optional: 'Template (optional)', suggested: 'next',
      no_templates: 'No templates yet.',
      date: 'Date', body_weight: 'Body weight (kg)', start_workout: 'Start workout',
      started_at: 'started {time}', last_time: 'Last', next_time: 'Target', comment: 'Comment', next_time_ph: 'Target for next time',
      comment_ph: 'How did it go?', kg: 'kg', reps: 'reps', sec: 'sec', form: 'form',
      add_set: '+ Set', set_note_ph: 'Note for this set', remove_set: 'Remove set', more: 'More',
      form_broke: 'Form broke', move_up: 'Move up', move_down: 'Move down', remove_ex: 'Remove exercise',
      add_exercise: 'Add exercise', add_exercise_ph: 'Exercise name', add: 'Add',
      kind_0: 'Weight + reps', kind_1: 'Reps only', kind_2: 'Time',
      session_comment: 'Workout comment', save_workout: 'Save', discard: 'Discard workout',
      discard_q: 'Discard this workout without saving?', yes_discard: 'Yes, discard', cancel: 'Cancel',
      saved: 'Saved', saved_offline: 'No connection — kept on this phone and will be sent when the connection is back.',
      not_synced: '{n} workout(s) not synced yet.', retry: 'Retry', synced: 'Waiting workouts were sent',
      save_as_template: 'Save as template', template_name: 'Template name', save: 'Save',
      just_saved_custom: 'Custom workout saved. Keep it as a template?', dismiss: 'Dismiss',
      nothing_to_save: 'Nothing to save. Enter reps or a duration for at least one set.',
      bad_number: '“{v}” is not a number.', editing: 'Editing', back: '← Back',
      history_empty: 'No workouts saved yet.', load_more: 'Load more', edit: 'Edit', delete: 'Delete',
      delete_q: 'Delete this workout for good?', yes_delete: 'Yes, delete', deleted: 'Deleted',
      min: 'min', duration: 'Duration', exercise_history: 'Exercise history', exhist_empty: 'Not done yet.',
      stats_totals: 'Totals', this_week: 'This week', this_month: 'This month', all_time: 'All time',
      per_week: 'Per week (last 4 weeks)', avg_duration: 'Average duration',
      stats_bw: 'Body weight', latest: 'Latest', change_30: 'Change over 30 days', stats_exercises: 'Exercises',
      col_exercise: 'Exercise', col_sessions: 'Times', col_weight: 'First → latest', col_best: 'Best', col_last: 'Last',
      stats_empty: 'Save a few workouts to see stats.',
      range: 'Range', since_last: 'Since last export', last_one: 'Last workout', d7: '7 days', d14: '14 days', d30: '30 days', custom: 'Custom',
      from: 'From', to: 'To', question: 'Question / comment for Claude', question_ph: 'e.g. How is my progress?',
      copy: 'Copy for Claude', copied: 'Copied', copy_failed: 'Could not copy — select the text and copy it by hand.',
      preview: 'Preview', no_export: 'No workouts in this range.', last_export: 'Last export: {when}', never_exported: 'Never exported.',
      backup: 'Download backup (JSON)', settings: 'Settings', devices: 'Devices', this_device: 'this device', last_seen: 'last seen {when}',
      remove: 'Remove', remove_device_q: 'Remove this device’s access?', remove_self_q: 'This is the device you are using. Removing it locks you out. Sure?',
      exercises: 'Exercises', new_exercise: '+ New exercise', name: 'Name', kind: 'Kind', aliases: 'Other names (comma-separated)', archived: 'Archived',
      templates: 'Templates', new_template: '+ New template', template_exercises: 'Exercises', delete_template: 'Delete template',
      delete_template_q: 'Delete this template? Past workouts are not affected.', no_exercises_yet: 'No exercises yet.',
      not_enrolled: 'This device is not enrolled.', error: 'Error: {msg}', offline: 'No connection.', loading: 'Loading…',
      form_mark: '* = form broke',
      ex_log_title: '# Workout log — {from} to {to} ({n} workouts)', ex_duration: 'Duration: {n} min', ex_bw: 'Body weight: {n} kg',
      ex_next: 'next time', ex_comment: 'comment', ex_session: 'Session comment', ex_question: 'My question / comment:',
      mock_mode: 'Demo mode: made-up data, no server.',
      finish_first: 'Save or discard the open workout first.',
      auth_login_title: 'Log in', username: 'Username', pin: 'PIN (4 digits)', pin_again: 'PIN again', login_btn: 'Log in',
      login_note: 'No account yet? Open the invite link you were sent.',
      reg_title: 'Welcome', reg_help: 'Choose a username and a 4-digit PIN. This device will not ask again; the PIN is only needed to log in on a new device — write it down.',
      reg_btn: 'Create account', setup_title: 'Choose your username and PIN',
      setup_help: 'All your data stays as it is. The PIN is only needed on a new device — write it down.', setup_btn: 'Save',
      user_taken: 'That username is taken.', user_bad: '3–24 characters: letters, digits, dot, underscore, hyphen.', user_ok: 'Available',
      pin_bad: 'The PIN must be exactly 4 digits.', pin_mismatch: 'The PINs do not match.',
      dev_title: 'Log in on this device', dev_help: 'This link logs this device into the account “{u}”. It works once.', dev_btn: 'Continue as “{u}”',
      link_invalid: 'This link is not valid any more (already used or expired).', to_login: 'Go to log in',
      welcome_title: 'Getting started', prog_title: 'Pick a starting program', prog_help: 'The program becomes templates you can change any time.',
      prog_full: 'Full body (3 days)', prog_ul: 'Upper / Lower (4 days)', prog_ppl: 'Push / Pull / Legs', prog_cal: 'Beginner calisthenics', prog_none: 'Start empty',
      hist_title: 'Do you have old workouts?', hist_help: 'You can convert your notes with an AI chatbot and bring them in here.',
      hist_now: 'Import now', hist_later: 'Later (Tools → Data)', welcome_go: 'Start',
      sec_account: 'Account', logged_in_as: 'Logged in as {u}', change_pin: 'Change PIN', new_pin: 'New PIN', pin_changed: 'PIN changed',
      add_device: 'Add another device', add_device_help: 'Open this link on the other device. Valid 24 hours, works once.',
      copy_link: 'Copy link', link_copied: 'Link copied', valid_until: 'valid until {when}',
      sessions: 'Logged-in devices', logout: 'Log out', logout_all: 'Log out everywhere', logout_all_q: 'Log out on all devices, including this one?', logout_q: 'Log out on this device? You’ll need your username and PIN to get back in.',
      sec_users: 'Users', invite_btn: '+ Invite link', invite_help: 'Send the link to the person you invite. Valid 7 days, works once.',
      pending_invites: 'Pending invites', revoke: 'Revoke', no_username: '(no username yet)', owner_tag: 'owner', user_workouts: '{n} workouts', login_wrong: 'Username or PIN is wrong.', make_template: 'Make this a template', update_template: 'Update template “{name}”', tpl_diff_order: 'order changed', tpl_diff_added: 'adds: {names}', tpl_diff_removed: 'removes: {names}', tpl_updated: 'Template “{name}” updated', tpl_create: 'Create template', make_template_help: 'The exercises in this workout become a new template, and this workout is saved under it.', tpl_made: 'Template “{name}” created', tpl_name_taken: 'A template with this name already exists.', ai_in_n: 'in {n} workouts', ai_keep_each: 'Keep each as my own, separate exercise', login_locked: 'Too many wrong PINs. Try again in {n} minutes.',
      locked_warn: 'Too many wrong PIN attempts', unlock: 'Unlock', recovery: 'Recovery link',
      recovery_help: 'Send this link to {u}: it logs their new device into their account. Valid 7 days.', created: 'created {when}',
      ai_import: 'Import your history (with AI)', restore_title: 'Import from file', ai_title: 'Import your history',
      ai_step1: '1. Copy this text', ai_step1_help: 'Paste it into Claude, ChatGPT or another chatbot, and add your old workout notes below it.',
      copy_prompt: 'Copy text', ai_step2: '2. Paste the chatbot’s answer here', ai_check: 'Check',
      ai_bad: 'No valid data found in the answer. Paste the whole code block the chatbot gave you.', ai_step3: '3. Review and import',
      ai_summary: '{n} workouts, {s} sets · {from} – {to}', ai_warnings: 'Notes from the chatbot', ai_skipped: '{n} invalid entries skipped',
      ai_mapping: 'Exercise matching', ai_mapping_help: 'Check which exercise each name was matched to; change it if wrong.',
      ai_keep: 'Keep as my own exercise', ai_own_new: 'new exercise', change: 'Change', ai_sample: 'Sample workouts',
      ai_import_btn: 'Import {n} workouts', ai_done: 'Added {w} workouts; {k} were already there.', ai_guess: 'guess',
      pick_ph: 'Search exercises (e.g. lat, push-up, rdl)', yours: 'yours', new_custom: 'Add new exercise: “{q}”', no_match: 'No match.',
      bw_saved: 'Body weight saved', bw_history: 'Body weight history', bw_add: 'Add body weight', bw_none: 'No body weight entries yet.',
      import_title: 'Import', import_help: 'Choose an import file (.json). Importing the same file twice creates no duplicates.',
      import_btn: 'Import', import_choose: 'Choose a file first.', import_bad: 'Could not read the file: not valid JSON.',
      import_done: 'Added {w} workouts, {s} sets, {e} exercises, {t} templates. {k} workouts were already there.'
    }
  };

  function t(key, vars) {
    var s = (T[lang] && T[lang][key]) || T.en[key] || key;
    if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k]);
    return s;
  }

  // ===================================================================== small helpers
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage may be unavailable */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { } }
  };

  var lang = (function () {
    var saved = store.get('gym.lang');
    if (saved === 'tr' || saved === 'en') return saved;
    return (navigator.language || '').toLowerCase().indexOf('tr') === 0 ? 'tr' : 'en';
  })();

  function $(sel, root) { return (root || document).querySelector(sel); }

  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) {
      for (var k in props) {
        var v = props[k];
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k === 'html') el.innerHTML = v; // trusted constants only (icons)
        else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
        else if (k === 'value') el.value = v;
        else if (k === 'checked') el.checked = !!v;
        else el.setAttribute(k, v === true ? '' : v);
      }
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
    el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }

  var ICONS = {
    up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    down: '<path d="M12 5v14M5 12l7 7 7-7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
    warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
    arrowup: '<path d="M12 18V6M7 11l5-5 5 5"/>'
  };
  function icon(name) {
    return h('span', { 'aria-hidden': 'true', html: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[name] + '</svg>' });
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayStr() { return dateStr(new Date()); }
  function parseDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parseDate(s); d.setDate(d.getDate() + n); return dateStr(d); }
  function daysBetween(a, b) { return Math.round((parseDate(b) - parseDate(a)) / 86400000); }
  function relDay(s) {
    var n = daysBetween(s, todayStr());
    if (n === 0) return t('today');
    if (n === 1) return t('yesterday');
    if (n < 0) return t('in_days', { n: -n });
    return t('days_ago', { n: n });
  }
  function niceDate(s) {
    try { return parseDate(s).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
    catch (e) { return s; }
  }
  function shortDate(s) {
    try { return parseDate(s).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'short' }); } catch (e) { return s; }
  }
  function weekday(s) {
    try { return parseDate(s).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'short' }); } catch (e) { return ''; }
  }
  function relTime(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    return relDay(dateStr(d)) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }
  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }

  // Numbers: accept "22,5" and "22.5"; show with the language's decimal mark.
  function parseNum(v) {
    if (v == null) return null;
    var s = String(v).trim().replace(',', '.');
    if (s === '') return null;
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }
  function fmt(n) {
    if (n == null || n === '') return '';
    var s = String(Math.round(Number(n) * 100) / 100);
    return lang === 'tr' ? s.replace('.', ',') : s;
  }
  // Duration: typed as plain seconds ("60", "60 sn", "60 sec"); old-style m:ss is still understood.
  function parseSecs(v) {
    if (v == null) return null;
    var s = String(v).trim().toLowerCase().replace(/\s*(saniye|seconds?|secs?|sn|s)\.?$/, '').trim();
    if (s === '') return null;
    var m = /^(\d+):(\d{1,2})$/.exec(s);
    if (m) return +m[1] * 60 + +m[2];
    var n = parseNum(s);
    return isNaN(n) ? NaN : Math.round(n);
  }
  // Seconds as a plain number for input boxes ("60"), and with the unit for reading ("60 sn" / "60 sec").
  function fmtSecs(n) { if (n == null || n === '') return ''; return String(Math.round(+n)); }
  function secText(n) { return n == null || n === '' ? '' : fmtSecs(n) + ' ' + t('sec'); }

  function toast(msg, isError) {
    var el = $('#toast');
    el.textContent = msg;
    el.className = 'toast show' + (isError ? ' error' : '');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { el.className = 'toast'; }, isError ? 4500 : 2200);
  }

  // ===================================================================== API
  var MOCK = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var mockReady = null;
  function loadMock() {
    if (!mockReady) mockReady = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = '/assets/mock.js'; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
    return mockReady;
  }

  function api(route, params, body) {
    var qs = '';
    if (params) for (var k in params) if (params[k] != null) qs += '&' + encodeURIComponent(k) + '=' + encodeURIComponent(params[k]);
    if (MOCK) return loadMock().then(function () { return window.GymMock.call(route, params || {}, body); })
      .catch(function (e) { if (e.status === 401 && route !== 'me' && route !== 'login') sessionLost(); throw e; });
    var opts = { method: body ? 'POST' : 'GET', credentials: 'same-origin', cache: 'no-store', headers: {} };
    if (body) { opts.headers['Content-Type'] = 'application/json'; opts.headers['X-Gym'] = '1'; opts.body = JSON.stringify(body); }
    return fetch('/api.ashx?r=' + route + qs, opts).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : {}; } catch (x) { /* not JSON */ }
        if (!res.ok) {
          var err = new Error((data && data.error) || ('HTTP ' + res.status)); err.status = res.status;
          if (res.status === 401 && route !== 'me' && route !== 'login') sessionLost();
          throw err;
        }
        return data;
      });
    }, function () { var e = new Error(t('offline')); e.offline = true; throw e; });
  }

  function fail(e) { toast(e.offline ? t('offline') : t('error', { msg: e.message }), true); }

  // ===================================================================== state
  var S = {
    tab: 'log',
    start: null,          // data from r=start
    draft: store.get('gym.draft'),
    queue: store.get('gym.queue') || [],
    overlay: null,        // { type: 'exhist', id }
    history: null,        // { workouts, hasMore, open, confirm }
    justSaved: null,      // { exercises: [ids], templating }
    exportRange: store.get('gym.exportRange') || 'since',
    exportFrom: null, exportTo: null,
    settings: { editEx: null, editTpl: null },
    user: null,           // { id, username, isOwner, needsSetup } from r=me
    auth: null            // login screen mode while logged out: login / register / device / setup / welcome / invalid
  };

  var saveDraftTimer = null;
  function saveDraft() {
    clearTimeout(saveDraftTimer);
    saveDraftTimer = setTimeout(function () { if (S.draft) store.set('gym.draft', S.draft); else store.del('gym.draft'); }, 250);
  }
  function saveDraftNow() { clearTimeout(saveDraftTimer); if (S.draft) store.set('gym.draft', S.draft); else store.del('gym.draft'); }

  function exercises() { return (S.start && S.start.exercises) || []; }
  function exerciseById(id) { return exercises().filter(function (e) { return e.id === id; })[0]; }
  function findExerciseByName(name) {
    var n = name.trim().toLocaleLowerCase();
    return exercises().filter(function (e) {
      if (e.name.toLocaleLowerCase() === n) return true;
      return (e.aliases || []).some(function (a) { return a.toLocaleLowerCase() === n; });
    })[0];
  }
  function templates() { return (S.start && S.start.templates) || []; }

  var CAT = window.GymCatalog || null;
  // Name to show for an exercise: the catalog name in the current language unless the user renamed it.
  function nameOf(exerciseId, fallback) {
    var e = exerciseId ? exerciseById(exerciseId) : null;
    if (!e) return fallback || '';
    return CAT ? CAT.displayName(e, lang) : e.name;
  }

  // Links existing exercises (e.g. imported ones) to their catalog entry, so search shows each exercise once.
  var linkTried = {}; // exercise ids already offered for linking in this visit
  function autoLink() {
    if (!CAT) return;
    var links = [];
    exercises().forEach(function (e) {
      if (e.catalogId || linkTried[e.id]) return;
      linkTried[e.id] = true;
      var hit = CAT.findByName(e.name);
      (e.aliases || []).forEach(function (a) { if (!hit) hit = CAT.findByName(a); });
      if (hit && !exercises().some(function (x) { return x.catalogId === hit.id; }) && !links.some(function (l) { return l.catalogId === hit.id; }))
        links.push({ id: e.id, catalogId: hit.id });
    });
    if (links.length) api('exercise-link', null, { links: links }).then(refreshStart).then(render)
      .catch(function () { links.forEach(function (l) { delete linkTried[l.id]; }); });
  }

  /* Search box over the catalog and the user's exercises. onPick({ exerciseId, catalogId, name, kind }) */
  function exercisePicker(onPick, opts) {
    opts = opts || {};
    var wrap = h('div', { class: 'picker' });
    var input = h('input', { class: 'input', placeholder: t('pick_ph'), autocomplete: 'off', maxlength: '100', 'aria-label': t('add_exercise'),
      role: 'combobox', 'aria-expanded': 'false', 'aria-autocomplete': 'list' });
    var kindSel = h('select', { class: 'select', 'aria-label': t('kind') }, [0, 1, 2].map(function (k) { return h('option', { value: String(k) }, t('kind_' + k)); }));
    var list = h('div', { class: 'picker-list', role: 'listbox' });
    var current = [];
    function choose(r) {
      input.value = ''; list.innerHTML = ''; input.setAttribute('aria-expanded', 'false');
      onPick(r);
    }
    function draw() {
      var q = input.value.trim();
      list.innerHTML = '';
      if (!q) { input.setAttribute('aria-expanded', 'false'); return; }
      current = CAT ? CAT.search(q, exercises(), lang, 8) : exercises().filter(function (e) {
        return e.name.toLocaleLowerCase().indexOf(q.toLocaleLowerCase()) >= 0; }).slice(0, 8).map(function (e) {
        return { exerciseId: e.id, catalogId: e.catalogId, name: e.name, kind: e.kind, own: true }; });
      current.forEach(function (r) {
        var g = r.group && CAT && CAT.groups[r.group] ? CAT.groups[r.group][lang === 'tr' ? 1 : 0] : '';
        list.appendChild(h('button', { class: 'picker-item', type: 'button', role: 'option', onclick: function () { choose(r); } },
          h('span', { class: 'picker-name', text: r.name }),
          h('span', { class: 'picker-meta' }, r.own ? h('span', { class: 'tag', text: t('yours') }) : null, g ? ' ' + g : '')));
      });
      if (!current.length) list.appendChild(h('p', { class: 'muted small', style: 'padding:8px 4px', text: t('no_match') }));
      if (opts.allowCustom !== false) {
        list.appendChild(h('div', { class: 'picker-new' },
          h('button', { class: 'linkbtn', type: 'button', onclick: function () { choose({ exerciseId: null, catalogId: null, name: q, kind: +kindSel.value, custom: true }); } },
            t('new_custom', { q: q })), kindSel));
      }
      input.setAttribute('aria-expanded', 'true');
    }
    input.addEventListener('input', draw);
    input.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); if (current[0]) choose(current[0]); }
      if (ev.key === 'Escape') { input.value = ''; draw(); }
    });
    wrap.appendChild(input);
    wrap.appendChild(list);
    return wrap;
  }

  /* Turns a picker result into a user exercise id, creating it from the catalog when needed. */
  function ensureExercise(r) {
    if (r.exerciseId) return Promise.resolve(r.exerciseId);
    var c = r.catalogId && CAT ? CAT.byId[r.catalogId] : null;
    return api('exercise-save', null, { name: c ? c.en : r.name, kind: r.kind, catalogId: r.catalogId || null })
      .then(function (d) { return refreshStart().then(function () { return d.id; }); });
  }

  function refreshStart() {
    return api('start').then(function (d) { S.start = d; autoLink(); }).catch(function (e) { if (e.status !== 401) fail(e); });
  }

  // Every new body weight value becomes a dated history entry right away (one per day; the latest value wins).
  function saveBodyWeight(date, raw) {
    var kg = parseNum(raw);
    if (kg == null) return;
    if (isNaN(kg) || kg < 20 || kg > 300) { toast(t('bad_number', { v: raw }), true); return; }
    api('bodyweight-save', null, { date: date, weightKg: kg }).then(function () {
      toast(t('bw_saved'));
      if (S.start) S.start.lastBodyWeightKg = kg;
      S.stats = null;
    }).catch(function (e) { if (!e.offline) fail(e); /* offline: the workout save carries it */ });
  }

  // ===================================================================== shell
  function setTitle(key) { $('#view-title').textContent = t(key); }

  function renderChrome() {
    document.documentElement.lang = lang;
    Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (b) {
      b.textContent = t('tab_' + b.getAttribute('data-tab'));
      if (b.getAttribute('data-tab') === S.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
    renderBanner();
  }

  function renderBanner() {
    var b = $('#banner');
    b.innerHTML = '';
    if (S.queue.length) {
      b.hidden = false;
      append(b, [h('span', { text: t('not_synced', { n: S.queue.length }) }),
        h('button', { class: 'btn small', type: 'button', onclick: function () { syncQueue(true); } }, t('retry'))]);
    } else if (MOCK) {
      b.hidden = false;
      append(b, h('span', { text: t('mock_mode') }));
    } else b.hidden = true;
  }

  function render() {
    if (S.auth) return renderAuth();
    renderChrome();
    var main = $('#main');
    main.innerHTML = '';
    if (S.overlay && S.overlay.type === 'exhist') return renderExerciseHistory(main);
    if (S.overlay && S.overlay.type === 'aiimport') return renderAiImport(main);
    if (S.tab === 'log') return S.draft ? renderWorkout(main) : renderStart(main);
    if (S.tab === 'history') return renderHistory(main);
    if (S.tab === 'stats') return renderStats(main);
    if (S.tab === 'export') return renderExport(main);
  }

  function go(tab) {
    S.tab = tab; S.overlay = null;
    render();
    window.scrollTo(0, 0);
  }

  // ===================================================================== sets: formatting and comparison
  function setNum(s, key) { var v = s[key]; return v == null || v === '' ? null : Number(v); }

  // "45 × 8, 8, 8*" style; groups consecutive sets with the same weight.
  function formatSets(sets, kind, opts) {
    opts = opts || {};
    var unit = opts.unit ? ' ' + t('kg') : '';
    var parts = [], cur = null;
    sets.forEach(function (s) {
      var mark = s.formBroke ? '*' : '';
      var note = opts.notes && s.note ? ' (' + s.note + ')' : '';
      if (kind === 2) { parts.push({ head: null, items: [fmtSecs(s.durationSec) + mark + note] }); cur = null; return; }
      var w = setNum(s, 'weightKg');
      var head = (kind === 0 || w != null) ? (w == null ? '—' : fmt(w) + unit) : null;
      var item = fmt(s.reps) + mark + note;
      if (cur && cur.head === head && !opts.splitEach) cur.items.push(item);
      else { cur = { head: head, items: [item] }; parts.push(cur); }
    });
    if (kind === 2) return parts.length ? parts.map(function (p) { return p.items[0]; }).join(', ') + ' ' + t('sec') : '';
    return parts.map(function (p) { return (p.head != null ? p.head + ' × ' : '× ') + p.items.join(', '); }).join(', ');
  }

  function beats(cur, prev, kind) {
    if (!prev) return false;
    if (kind === 2) { var d = parseSecs(cur.durationSec), pd = prev.durationSec; return d != null && !isNaN(d) && pd != null && d > pd; }
    var r = parseNum(cur.reps), pr = prev.reps == null ? null : Number(prev.reps);
    if (r == null || isNaN(r) || pr == null) return false;
    if (kind === 1) return r > pr;
    var w = parseNum(cur.weightKg), pw = prev.weightKg == null ? null : Number(prev.weightKg);
    if (w == null || isNaN(w) || pw == null) return false;
    return w > pw || (w === pw && r > pr);
  }

  // ===================================================================== Log: start screen
  // Suggests the template not done for the longest time (A/B alternate); templates never used are not suggested.
  function suggestedTemplateId() {
    var used = templates().filter(function (x) { return x.lastDate; });
    if (!used.length) return templates().length ? templates()[0].id : null;
    used.sort(function (a, b) { return a.lastDate < b.lastDate ? -1 : a.lastDate > b.lastDate ? 1 : 0; });
    return used[0].id;
  }

  function renderStart(main) {
    setTitle('title_log');
    var st = S.start;
    var chosen = S.startChoice === undefined ? null : S.startChoice;
    var suggested = suggestedTemplateId();

    if (S.justSaved) main.appendChild(renderJustSaved());

    var last = st && st.lastWorkout;
    main.appendChild(h('div', { class: 'section' },
      h('p', { class: 'lastline' }, last
        ? t('last_workout', { name: last.templateName || t('custom_workout'), when: relDay(last.date) })
        : t('no_workouts'))));

    var dateIn = h('input', { class: 'input', type: 'date', value: S.startDate || todayStr(), max: todayStr(),
      oninput: function () { S.startDate = dateIn.value; } });
    var bwIn = h('input', { class: 'input', inputmode: 'decimal', autocomplete: 'off',
      placeholder: st && st.lastBodyWeightKg != null ? fmt(st.lastBodyWeightKg) : '', value: S.startBw || '',
      oninput: function () { S.startBw = bwIn.value; },
      onchange: function () { saveBodyWeight(dateIn.value || todayStr(), bwIn.value); } });
    main.appendChild(h('div', { class: 'section start-grid' },
      h('label', { class: 'field' }, h('span', { text: t('date') }), dateIn),
      h('label', { class: 'field' }, h('span', { text: t('body_weight') }), bwIn)));

    var tplSection = h('div', { class: 'section' }, h('h2', { text: t('template_optional') }));
    if (templates().length) {
      var chips = h('div', { class: 'chips', role: 'group', 'aria-label': t('template_optional') });
      templates().forEach(function (tp) {
        chips.appendChild(h('button', {
          class: 'chip', type: 'button', 'aria-pressed': chosen === tp.id ? 'true' : 'false',
          onclick: function () { S.startChoice = (chosen === tp.id ? null : tp.id); render(); }
        }, tp.name, tp.id === suggested ? h('span', { class: 'tag', text: t('suggested') }) : null));
      });
      tplSection.appendChild(chips);
    } else tplSection.appendChild(h('p', { class: 'muted small', text: t('no_templates') }));
    if (S.startTpl) {
      tplSection.appendChild(templateForm(S.startTpl, function () { S.startTpl = null; }));
    } else {
      tplSection.appendChild(h('button', { class: 'btn small', type: 'button', style: 'margin-top:10px',
        onclick: function () { S.startTpl = { id: null, name: '', exerciseIds: [] }; render(); } }, t('new_template')));
    }
    main.appendChild(tplSection);

    var startBtn = h('button', { class: 'btn primary block', type: 'button' },
      t('start_workout') + (chosen ? ' — ' + templates().filter(function (x) { return x.id === chosen; }).map(function (x) { return x.name; })[0] : ' — ' + t('custom_workout')));
    startBtn.addEventListener('click', function () {
      startBtn.disabled = true;
      var bw = parseNum(bwIn.value);
      if (isNaN(bw)) { toast(t('bad_number', { v: bwIn.value }), true); startBtn.disabled = false; return; }
      startWorkout(chosen, dateIn.value || todayStr(), bw).catch(function (e) { fail(e); startBtn.disabled = false; });
    });
    main.appendChild(h('div', { class: 'section' }, startBtn));
  }

  function renderJustSaved() {
    var js = S.justSaved;
    var box = h('div', { class: 'section notice stack' });
    if (!js.templating) {
      box.appendChild(h('p', { text: t('just_saved_custom') }));
      box.appendChild(h('div', { class: 'row' },
        h('button', { class: 'btn small primary', type: 'button', onclick: function () { js.templating = true; render(); } }, t('save_as_template')),
        h('button', { class: 'btn small ghost', type: 'button', onclick: function () { S.justSaved = null; render(); } }, t('dismiss'))));
    } else {
      box.appendChild(templateNameForm(js.exercises, function () { S.justSaved = null; render(); }));
    }
    return box;
  }

  function templateNameForm(exerciseIds, done) {
    var nameIn = h('input', { class: 'input', placeholder: t('template_name'), maxlength: '50' });
    var form = h('form', { class: 'row', onsubmit: function (ev) {
      ev.preventDefault();
      var name = nameIn.value.trim();
      if (!name) { nameIn.focus(); return; }
      api('template-save', { }, { name: name, exerciseIds: exerciseIds })
        .then(function () { toast(t('saved')); return refreshStart(); })
        .then(done).catch(fail);
    } }, h('div', { style: 'flex:1;min-width:160px' }, nameIn),
      h('button', { class: 'btn primary', type: 'submit' }, t('save')),
      h('button', { class: 'btn ghost', type: 'button', onclick: done }, t('cancel')));
    setTimeout(function () { nameIn.focus(); }, 0);
    return form;
  }

  // ===================================================================== Log: building a draft
  function blankSet() { return { weightKg: '', reps: '', durationSec: '', formBroke: false, note: '' }; }

  // Weight is carried over from last time (it rarely changes); reps/duration are typed, with last time as placeholder.
  function setsFromLast(last, kind) {
    var prev = (last && last.sets) || [];
    if (!prev.length) return [blankSet()];
    return prev.map(function (p) {
      var s = blankSet();
      if (kind === 0 && p.weightKg != null) s.weightKg = fmt(p.weightKg);
      if (kind === 1 && p.weightKg != null) s.weightKg = fmt(p.weightKg);
      return s;
    });
  }

  function draftExercise(exerciseId, name, kind, last) {
    return { exerciseId: exerciseId, name: name, kind: kind, last: last || null, comment: '', nextTarget: '', sets: setsFromLast(last, kind) };
  }

  function startWorkout(templateId, date, bw) {
    var base = {
      clientId: uuid(), id: null, date: date, templateId: templateId, templateName: null,
      startedAt: new Date().toISOString(), bodyWeightKg: bw == null ? '' : fmt(bw), comment: '', exercises: []
    };
    if (!templateId) { S.draft = base; saveDraftNow(); render(); return Promise.resolve(); }
    return api('template-start', { id: templateId }).then(function (d) {
      var tp = templates().filter(function (x) { return x.id === templateId; })[0];
      base.templateName = tp ? tp.name : null;
      base.exercises = d.exercises.map(function (e) { return draftExercise(e.exerciseId, e.name, e.kind, e.last); });
      S.draft = base; saveDraftNow(); S.startChoice = undefined; S.startBw = ''; S.startDate = null;
      render();
    });
  }

  function editWorkout(id) {
    return api('workout', { id: id }).then(function (d) {
      var w = d.workout;
      var draft = {
        clientId: w.clientId || uuid(), id: w.id, date: w.date, templateId: w.templateId, templateName: w.templateName,
        startedAt: w.startedAt, bodyWeightKg: w.bodyWeightKg == null ? '' : fmt(w.bodyWeightKg), comment: w.comment || '',
        exercises: [], editing: true
      };
      return Promise.all(w.exercises.map(function (e) {
        return api('exercise-last', { id: e.exerciseId, exclude: w.id }).then(function (r) {
          return {
            exerciseId: e.exerciseId, name: e.name, kind: e.kind, last: r.last, comment: e.comment || '', nextTarget: e.nextTarget || '',
            sets: e.sets.map(function (s) {
              return { weightKg: s.weightKg == null ? '' : fmt(s.weightKg), reps: s.reps == null ? '' : fmt(s.reps),
                durationSec: s.durationSec == null ? '' : fmtSecs(s.durationSec),
                formBroke: !!s.formBroke, note: s.note || '' };
            })
          };
        });
      })).then(function (exs) {
        draft.exercises = exs;
        S.draft = draft; saveDraftNow(); S.tab = 'log'; S.overlay = null;
        render(); window.scrollTo(0, 0);
      });
    });
  }

  // ===================================================================== Log: active workout
  function renderWorkout(main) {
    var d = S.draft;
    setTitle('title_log');
    var started = d.startedAt ? new Date(d.startedAt) : null;
    main.appendChild(h('div', { class: 'wo-head' },
      h('h2', { text: (d.editing ? t('editing') + ': ' : '') + (d.templateName || t('custom_workout')) }),
      h('p', { class: 'muted small' }, niceDate(d.date) + (started && !d.editing ? ' · ' + t('started_at', { time: pad(started.getHours()) + ':' + pad(started.getMinutes()) }) : ''))));

    d.exercises.forEach(function (ex, i) { main.appendChild(renderExerciseBlock(ex, i)); });
    main.appendChild(renderAddExercise());

    var commentIn = h('textarea', { class: 'textarea', placeholder: t('comment_ph'), value: d.comment,
      oninput: function () { d.comment = commentIn.value; saveDraft(); } });
    var bwIn = h('input', { class: 'input', inputmode: 'decimal', value: d.bodyWeightKg,
      oninput: function () { d.bodyWeightKg = bwIn.value; saveDraft(); },
      onchange: function () { saveBodyWeight(d.date, bwIn.value); } });
    main.appendChild(h('div', { class: 'section stack' },
      h('label', { class: 'field' }, h('span', { text: t('session_comment') }), commentIn),
      h('label', { class: 'field' }, h('span', { text: t('body_weight') }), bwIn)));

    var saveBtn = h('button', { class: 'btn primary block', type: 'button' }, t('save_workout'));
    saveBtn.addEventListener('click', function () { saveBtn.disabled = true; saveWorkout().then(function () { saveBtn.disabled = false; }); });
    main.appendChild(h('div', { class: 'section' }, saveBtn));
    if (!d.templateId && !d.editing && d.exercises.length) main.appendChild(renderMakeTemplate());
    var diff = !d.editing && d.templateId ? templateDiff(d) : null;
    if (diff) main.appendChild(renderUpdateTemplate(diff));
    main.appendChild(renderDiscard());
  }

  // Exercises typed as new names (or added offline) have no id yet; create them first.
  function ensureDraftExerciseIds(d) {
    var chain = Promise.resolve();
    d.exercises.forEach(function (ex) {
      if (ex.exerciseId) return;
      chain = chain.then(function () {
        return api('exercise-save', null, { name: ex.name, kind: ex.kind, catalogId: ex.catalogId || null }).then(function (r) { ex.exerciseId = r.id; saveDraftNow(); });
      });
    });
    return chain.then(function () {
      var ids = [];
      d.exercises.forEach(function (ex) { if (ids.indexOf(ex.exerciseId) < 0) ids.push(ex.exerciseId); });
      return ids;
    });
  }

  // How today's exercise list differs from the template it was started from; null when it matches.
  function templateDiff(d) {
    var tpl = templates().filter(function (x) { return x.id === d.templateId; })[0];
    if (!tpl || !d.exercises.length) return null;
    var cur = [], seen = {};
    d.exercises.forEach(function (ex) {
      var key = ex.exerciseId ? 'i' + ex.exerciseId : 'n' + ex.name.toLocaleLowerCase();
      if (!seen[key]) { seen[key] = 1; cur.push({ key: key, id: ex.exerciseId, name: ex.name }); }
    });
    var tplKeys = tpl.exerciseIds.map(function (id) { return 'i' + id; });
    var added = cur.filter(function (c) { return tplKeys.indexOf(c.key) < 0; });
    var removed = tpl.exerciseIds.filter(function (id) { return !seen['i' + id]; });
    var inBoth = cur.filter(function (c) { return tplKeys.indexOf(c.key) >= 0; }).map(function (c) { return c.key; });
    var tplOrder = tplKeys.filter(function (k) { return inBoth.indexOf(k) >= 0; });
    var moved = inBoth.join() !== tplOrder.join();
    if (!added.length && !removed.length && !moved) return null;
    return { tpl: tpl, moved: moved, added: added.map(function (c) { return c.name; }), removed: removed.map(function (id) { return nameOf(id, '?'); }) };
  }

  // "Update template" at the end of a template workout whose exercises or order were changed.
  function renderUpdateTemplate(diff) {
    var d = S.draft;
    var parts = [];
    if (diff.moved) parts.push(t('tpl_diff_order'));
    if (diff.added.length) parts.push(t('tpl_diff_added', { names: diff.added.join(', ') }));
    if (diff.removed.length) parts.push(t('tpl_diff_removed', { names: diff.removed.join(', ') }));
    var line = parts.join(' · ');
    var btn = h('button', { class: 'btn block', type: 'button' }, t('update_template', { name: diff.tpl.name }));
    btn.addEventListener('click', function () {
      btn.disabled = true;
      ensureDraftExerciseIds(d).then(function (ids) {
        return api('template-save', null, { id: diff.tpl.id, name: diff.tpl.name, exerciseIds: ids });
      }).then(function () {
        toast(t('tpl_updated', { name: diff.tpl.name }));
        return refreshStart();
      }).then(render).catch(function (e) { btn.disabled = false; fail(e); });
    });
    return h('div', { class: 'section stack' }, btn,
      h('p', { class: 'muted small', style: 'margin:0;text-align:center', text: line.charAt(0).toLocaleUpperCase() + line.slice(1) }));
  }

  // "Make this a template" at the end of a workout without a template: its exercises become a new template,
  // and the open workout is then saved under that template.
  function renderMakeTemplate() {
    var d = S.draft, wrap = h('div', { class: 'section' });
    if (!S.makeTpl) {
      wrap.appendChild(h('button', { class: 'btn block', type: 'button', onclick: function () { S.makeTpl = true; render(); } }, t('make_template')));
      return wrap;
    }
    var nameIn = h('input', { class: 'input', placeholder: t('template_name'), maxlength: '50', 'aria-label': t('template_name') });
    var ok = h('button', { class: 'btn primary', type: 'submit' }, t('tpl_create'));
    wrap.appendChild(h('form', { class: 'notice stack', onsubmit: function (ev) {
      ev.preventDefault();
      var name = nameIn.value.trim();
      if (!name) { nameIn.focus(); return; }
      if (templates().some(function (x) { return x.name.toLocaleLowerCase() === name.toLocaleLowerCase(); })) { toast(t('tpl_name_taken'), true); nameIn.focus(); return; }
      ok.disabled = true;
      ensureDraftExerciseIds(d).then(function (ids) {
        return api('template-save', null, { name: name, exerciseIds: ids });
      }).then(function (r) {
        d.templateId = r.id; d.templateName = name; S.makeTpl = false; saveDraftNow();
        toast(t('tpl_made', { name: name }));
        return refreshStart();
      }).then(render).catch(function (e) {
        ok.disabled = false; saveDraftNow();
        if (e.status === 409) toast(t('tpl_name_taken'), true); else fail(e);
      });
    } }, h('p', { class: 'small', text: t('make_template_help') }), nameIn,
      h('div', { class: 'row' }, ok, h('button', { class: 'btn ghost', type: 'button', onclick: function () { S.makeTpl = false; render(); } }, t('cancel')))));
    setTimeout(function () { nameIn.focus(); }, 0);
    return wrap;
  }

  function renderDiscard() {
    var wrap = h('div', { class: 'section' });
    if (!S.confirmDiscard) {
      wrap.appendChild(h('button', { class: 'btn danger ghost block', type: 'button', onclick: function () { S.confirmDiscard = true; render(); } }, t('discard')));
    } else {
      wrap.appendChild(h('div', { class: 'confirm' },
        h('span', { style: 'flex:1', text: t('discard_q') }),
        h('button', { class: 'btn small danger', type: 'button', onclick: function () { S.confirmDiscard = false; S.makeTpl = false; S.draft = null; saveDraftNow(); render(); } }, t('yes_discard')),
        h('button', { class: 'btn small', type: 'button', onclick: function () { S.confirmDiscard = false; render(); } }, t('cancel'))));
    }
    return wrap;
  }

  function renderExerciseBlock(ex, exIndex) {
    var d = S.draft;
    var shown = nameOf(ex.exerciseId, ex.name);
    var block = h('section', { class: 'ex', 'aria-label': shown });
    var nameBtn = h('button', { class: 'linkbtn ex-name', type: 'button', onclick: function () { openExerciseHistory(ex.exerciseId); } }, shown);
    if (!ex.exerciseId) nameBtn.disabled = true;
    block.appendChild(h('div', { class: 'ex-head' }, nameBtn,
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('move_up'), disabled: exIndex === 0, onclick: function () { moveExercise(exIndex, -1); } }, icon('up')),
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('move_down'), disabled: exIndex === d.exercises.length - 1, onclick: function () { moveExercise(exIndex, 1); } }, icon('down')),
      h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('remove_ex'), onclick: function () { d.exercises.splice(exIndex, 1); saveDraft(); render(); } }, icon('x'))));

    var last = ex.last;
    if (last && last.nextTarget) block.appendChild(h('p', { class: 'target' }, h('strong', { text: t('next_time') + ': ' }), last.nextTarget));
    if (last && last.sets && last.sets.length) {
      block.appendChild(h('p', { class: 'last' }, t('last_time') + ' · ' + niceDate(last.date) + ' — ' + formatSets(last.sets, ex.kind, { notes: false }) +
        (last.comment ? ' — “' + last.comment + '”' : '')));
    }

    var sets = h('div', { class: 'sets' });
    var k = ex.kind;
    var kc = k === 0 ? '' : ' k' + k;
    sets.appendChild(h('div', { class: 'set-head' + kc, 'aria-hidden': 'true' },
      h('span', { text: '#' }),
      k === 0 ? h('span', { text: t('kg') }) : null,
      h('span', { text: k === 2 ? t('sec') : t('reps') }),
      h('span', { text: t('form') }), h('span', { text: '' })));
    ex.sets.forEach(function (s, si) { renderSetRow(sets, ex, exIndex, s, si); });
    block.appendChild(sets);

    var commentIn = h('textarea', { class: 'textarea', rows: '2', placeholder: t('comment_ph'), value: ex.comment, 'aria-label': t('comment'),
      oninput: function () { ex.comment = commentIn.value; saveDraft(); } });
    var nextIn = h('input', { class: 'input', placeholder: t('next_time_ph'), value: ex.nextTarget, maxlength: '200', 'aria-label': t('next_time'),
      oninput: function () { ex.nextTarget = nextIn.value; saveDraft(); } });
    block.appendChild(h('div', { class: 'ex-foot' },
      h('div', null, h('button', { class: 'btn small', type: 'button', onclick: function () { addSet(ex); } }, t('add_set'))),
      commentIn, nextIn));
    return block;
  }

  function placeholderFor(ex, si, key) {
    var prev = ex.last && ex.last.sets;
    if (!prev || !prev.length) return '';
    var p = prev[Math.min(si, prev.length - 1)];
    if (key === 'durationSec') return p.durationSec == null ? '' : secText(p.durationSec);
    return p[key] == null ? '' : fmt(p[key]);
  }

  function renderSetRow(container, ex, exIndex, s, si) {
    var k = ex.kind;
    var prev = ex.last && ex.last.sets ? ex.last.sets[si] : null;
    var row = h('div', { class: 'set' + (k === 0 ? '' : ' k' + k) });
    var upMark = h('span', { class: 'up', hidden: !beats(s, prev, k), title: '↑' }, icon('arrowup'));

    function onValue(key, input) {
      return function () {
        s[key] = input.value;
        upMark.hidden = !beats(s, prev, k);
        saveDraft();
      };
    }

    row.appendChild(h('span', { class: 'idx', text: String(si + 1) }));
    if (k === 0) {
      var wIn = h('input', { class: 'input', inputmode: 'decimal', autocomplete: 'off', value: s.weightKg, placeholder: placeholderFor(ex, si, 'weightKg'), 'aria-label': t('kg') + ' ' + (si + 1) });
      wIn.addEventListener('input', onValue('weightKg', wIn));
      row.appendChild(wIn);
    }
    var key = k === 2 ? 'durationSec' : 'reps';
    var mainIn = h('input', { class: 'input', inputmode: k === 2 ? 'numeric' : 'decimal', autocomplete: 'off', value: s[key], placeholder: placeholderFor(ex, si, key),
      'aria-label': (k === 2 ? t('sec') : t('reps')) + ' ' + (si + 1) });
    mainIn.addEventListener('input', onValue(key, mainIn));
    row.appendChild(h('div', { class: 'cell' }, mainIn, upMark));

    var formBtn = h('button', { class: 'iconbtn', type: 'button', 'aria-pressed': s.formBroke ? 'true' : 'false', 'aria-label': t('form_broke'), title: t('form_broke') }, icon('warn'));
    formBtn.addEventListener('click', function () { s.formBroke = !s.formBroke; formBtn.setAttribute('aria-pressed', s.formBroke ? 'true' : 'false'); saveDraft(); });
    row.appendChild(formBtn);

    var moreBtn = h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('more'), 'aria-expanded': s._open ? 'true' : 'false' }, icon('more'));
    moreBtn.addEventListener('click', function () { s._open = !s._open; render(); });
    row.appendChild(moreBtn);
    container.appendChild(row);

    if (s._open || s.note) {
      var noteIn = h('input', { class: 'input', value: s.note, placeholder: t('set_note_ph'), maxlength: '200', 'aria-label': t('set_note_ph') });
      noteIn.addEventListener('input', function () { s.note = noteIn.value; saveDraft(); });
      container.appendChild(h('div', { class: 'set-extra' }, h('span'), noteIn,
        h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('remove_set'), onclick: function () { ex.sets.splice(si, 1); saveDraft(); render(); } }, icon('x'))));
    }
  }

  function addSet(ex) {
    var prev = ex.sets[ex.sets.length - 1];
    var s = blankSet();
    if (prev) { s.weightKg = prev.weightKg; s.reps = prev.reps; s.durationSec = prev.durationSec; }
    ex.sets.push(s);
    saveDraft(); render();
  }

  function moveExercise(i, dir) {
    var list = S.draft.exercises, j = i + dir;
    if (j < 0 || j >= list.length) return;
    var tmp = list[i]; list[i] = list[j]; list[j] = tmp;
    saveDraft(); render();
  }

  function renderAddExercise() {
    var picker = exercisePicker(function (r) {
      if (r.custom) { S.draft.exercises.push(draftExercise(null, r.name, r.kind, null)); saveDraft(); render(); return; }
      ensureExercise(r).then(function (id) {
        return api('exercise-last', { id: id, exclude: S.draft.id || 0 }).then(function (x) {
          S.draft.exercises.push(draftExercise(id, nameOf(id, r.name), r.kind, x.last)); saveDraft(); render();
        });
      }).catch(function (e) {
        if (!e.offline) { fail(e); return; }
        var c = r.catalogId && CAT ? CAT.byId[r.catalogId] : null; // offline: created on save
        var d = draftExercise(null, c ? c.en : r.name, r.kind, null); d.catalogId = r.catalogId || null;
        S.draft.exercises.push(d); saveDraft(); render();
      });
    });
    return h('div', { class: 'section stack' }, h('h2', { text: t('add_exercise') }), picker);
  }

  // ===================================================================== Log: saving
  function buildPayload() {
    var d = S.draft, problem = null;
    function num(v, parser) {
      var n = (parser || parseNum)(v);
      if (n != null && isNaN(n) && !problem) problem = t('bad_number', { v: v });
      return n == null || isNaN(n) ? null : n;
    }
    var exs = [];
    d.exercises.forEach(function (ex) {
      var sets = [];
      ex.sets.forEach(function (s) {
        var reps = ex.kind === 2 ? null : num(s.reps);
        var dur = ex.kind === 2 ? num(s.durationSec, parseSecs) : null;
        if (reps == null && dur == null) return; // empty row = not done
        sets.push({ weightKg: ex.kind === 2 ? null : num(s.weightKg), reps: reps, durationSec: dur, formBroke: !!s.formBroke, note: (s.note || '').trim() || null });
      });
      var comment = (ex.comment || '').trim(), next = (ex.nextTarget || '').trim();
      if (!sets.length && !comment && !next) return; // skipped exercise
      exs.push({ exerciseId: ex.exerciseId, catalogId: ex.catalogId || null, name: ex.name, kind: ex.kind, comment: comment || null, nextTarget: next || null, sets: sets });
    });
    var payload = {
      id: d.id, clientId: d.clientId, date: d.date, templateId: d.templateId, comment: (d.comment || '').trim() || null,
      bodyWeightKg: num(d.bodyWeightKg), startedAt: d.startedAt, endedAt: d.editing ? null : new Date().toISOString(), exercises: exs
    };
    if (problem) return { error: problem };
    if (!exs.some(function (e) { return e.sets.length; })) return { error: t('nothing_to_save') };
    return { payload: payload };
  }

  function saveWorkout() {
    var b = buildPayload();
    if (b.error) { toast(b.error, true); return Promise.resolve(); }
    var p = b.payload;
    var wasCustom = !p.templateId && !S.draft.editing;
    return api('workout-save', null, p).then(function () {
      afterSave(wasCustom, p);
      toast(t('saved'));
      return refreshStart().then(render);
    }).catch(function (e) {
      if (e.offline) {
        S.queue.push(p); store.set('gym.queue', S.queue);
        afterSave(false, p);
        toast(t('saved_offline'));
        render();
      } else fail(e);
    });
  }

  function afterSave(wasCustom, p) {
    S.justSaved = wasCustom ? { exercises: null, names: p.exercises.map(function (e) { return e.name; }), templating: false } : null;
    S.draft = null; S.confirmDiscard = false; S.makeTpl = false; saveDraftNow();
    S.history = null;
  }

  // The just-saved custom workout's exercises become the template; new names were created by the save, so look them up.
  var _templateNameForm = templateNameForm;
  templateNameForm = function (exerciseIds, done) {
    if (exerciseIds) return _templateNameForm(exerciseIds, done);
    var names = (S.justSaved && S.justSaved.names) || [];
    var ids = names.map(function (n) { var e = findExerciseByName(n); return e ? e.id : null; }).filter(function (x) { return x; });
    return _templateNameForm(ids, done);
  };

  var syncing = false;
  function syncQueue(manual) {
    if (syncing || !S.queue.length || !S.user || S.auth) return;
    syncing = true;
    var next = function () {
      if (!S.queue.length) { syncing = false; toast(t('synced')); refreshStart().then(render); return; }
      api('workout-save', null, S.queue[0]).then(function () {
        S.queue.shift(); store.set('gym.queue', S.queue); renderBanner(); next();
      }).catch(function (e) {
        syncing = false;
        if (!e.offline) { // the server refused it; keep it but tell the user
          fail(e);
        } else if (manual) toast(t('offline'), true);
      });
    };
    next();
  }

  // ===================================================================== exercise history
  function openExerciseHistory(id) {
    if (!id) return;
    S.overlay = { type: 'exhist', id: id, entries: null, hasMore: false, from: S.tab };
    render(); window.scrollTo(0, 0);
    loadExerciseHistory(0);
  }

  function loadExerciseHistory(offset) {
    var o = S.overlay;
    api('exercise-history', { id: o.id, offset: offset, limit: 20 }).then(function (d) {
      if (S.overlay !== o) return;
      o.name = d.name;
      o.entries = (o.entries || []).concat(d.entries);
      o.hasMore = d.hasMore;
      render();
    }).catch(fail);
  }

  function renderExerciseHistory(main) {
    var o = S.overlay;
    var ex = exerciseById(o.id);
    setTitle('exercise_history');
    main.appendChild(h('div', { class: 'section' },
      h('button', { class: 'btn small ghost', type: 'button', onclick: function () { S.overlay = null; render(); } }, t('back')),
      h('h2', { style: 'margin-top:10px;font-size:1.25rem', text: nameOf(o.id, o.name) })));
    if (!o.entries) { main.appendChild(h('p', { class: 'empty', text: t('loading') })); return; }
    if (!o.entries.length) { main.appendChild(h('p', { class: 'empty', text: t('exhist_empty') })); return; }
    var kind = ex ? ex.kind : 0;
    var list = h('div', { class: 'list' });
    o.entries.forEach(function (e) {
      list.appendChild(h('div', { class: 'item' },
        h('div', { class: 'item-head' }, h('span', { class: 'item-title', text: niceDate(e.date) }), h('span', { class: 'muted small', text: e.templateName || t('custom_workout') })),
        h('div', { class: 'exline', text: formatSets(e.sets, kind, { notes: true }) }),
        e.comment ? h('div', { class: 'note', text: '“' + e.comment + '”' }) : null,
        e.nextTarget ? h('div', { class: 'note' }, h('strong', { text: t('next_time') + ': ' }), e.nextTarget) : null));
    });
    main.appendChild(list);
    if (o.hasMore) main.appendChild(h('div', { class: 'section' },
      h('button', { class: 'btn block', type: 'button', onclick: function () { loadExerciseHistory(o.entries.length); } }, t('load_more'))));
  }

  // ===================================================================== History
  function renderHistory(main) {
    setTitle('title_history');
    if (!S.history) {
      S.history = { workouts: null, hasMore: false, open: null, confirm: null, templating: null };
      loadHistory(0);
    }
    var H = S.history;
    if (!H.workouts) { main.appendChild(h('p', { class: 'empty', text: t('loading') })); return; }
    if (!H.workouts.length) { main.appendChild(h('p', { class: 'empty', text: t('history_empty') })); return; }
    var list = h('div', { class: 'list' });
    H.workouts.forEach(function (w) { list.appendChild(renderHistoryItem(w)); });
    main.appendChild(list);
    if (H.hasMore) main.appendChild(h('div', { class: 'section' },
      h('button', { class: 'btn block', type: 'button', onclick: function () { loadHistory(H.workouts.length); } }, t('load_more'))));
  }

  function loadHistory(offset) {
    var H = S.history;
    api('workouts', { offset: offset, limit: 20 }).then(function (d) {
      if (S.history !== H) return;
      H.workouts = (offset ? H.workouts : []).concat(d.workouts);
      H.hasMore = d.hasMore;
      if (S.tab === 'history') render();
    }).catch(function (e) { H.workouts = H.workouts || []; fail(e); if (S.tab === 'history') render(); });
  }

  function renderHistoryItem(w) {
    var H = S.history;
    var open = H.open === w.id;
    var meta = [w.templateName || t('custom_workout')];
    if (w.durationMin) meta.push(w.durationMin + ' ' + t('min'));
    if (w.bodyWeightKg != null) meta.push(fmt(w.bodyWeightKg) + ' kg');
    var item = h('div', { class: 'item' });
    var toggle = h('button', { class: 'item-toggle', type: 'button', 'aria-expanded': open ? 'true' : 'false',
      onclick: function () { H.open = open ? null : w.id; H.confirm = null; H.templating = null; render(); } },
      h('div', { class: 'item-head' }, h('span', { class: 'item-title', text: niceDate(w.date) }), h('span', { class: 'muted small', text: meta.join(' · ') })),
      w.exercises.map(function (e) {
        return h('div', { class: 'exline' }, h('span', { class: 'n', text: nameOf(e.exerciseId, e.name) }), e.sets.length ? ' ' + formatSets(e.sets, e.kind, { notes: open }) : '');
      }));
    item.appendChild(toggle);
    if (open) {
      w.exercises.forEach(function (e) {
        var en = nameOf(e.exerciseId, e.name);
        if (e.comment) item.appendChild(h('div', { class: 'note' }, h('strong', { text: en + ': ' }), e.comment));
        if (e.nextTarget) item.appendChild(h('div', { class: 'note' }, h('strong', { text: t('next_time') + ' (' + en + '): ' }), e.nextTarget));
      });
      if (w.comment) item.appendChild(h('div', { class: 'note' }, h('strong', { text: t('session_comment') + ': ' }), w.comment));
      if (H.confirm === w.id) {
        item.appendChild(h('div', { class: 'confirm', style: 'margin-top:10px' }, h('span', { style: 'flex:1', text: t('delete_q') }),
          h('button', { class: 'btn small danger', type: 'button', onclick: function () {
            api('workout-delete', null, { id: w.id }).then(function () {
              H.workouts = H.workouts.filter(function (x) { return x.id !== w.id; }); H.open = null; H.confirm = null;
              toast(t('deleted')); refreshStart(); render();
            }).catch(fail);
          } }, t('yes_delete')),
          h('button', { class: 'btn small', type: 'button', onclick: function () { H.confirm = null; render(); } }, t('cancel'))));
      } else if (H.templating === w.id) {
        item.appendChild(h('div', { style: 'margin-top:10px' }, _templateNameForm(w.exercises.map(function (e) { return e.exerciseId; }), function () { H.templating = null; render(); })));
      } else {
        item.appendChild(h('div', { class: 'actions' },
          h('button', { class: 'btn small', type: 'button', onclick: function () {
            if (S.draft) { toast(t('finish_first'), true); return; }
            editWorkout(w.id).catch(fail);
          } }, t('edit')),
          !w.templateId ? h('button', { class: 'btn small', type: 'button', onclick: function () { H.templating = w.id; render(); } }, t('save_as_template')) : null,
          h('button', { class: 'btn small danger', type: 'button', onclick: function () { H.confirm = w.id; render(); } }, t('delete'))));
      }
    }
    return item;
  }

  // ===================================================================== Stats
  function renderStats(main) {
    setTitle('title_stats');
    if (!S.stats || S.stats.lang !== lang) { S.stats = { data: null, lang: lang }; api('stats', { today: todayStr() }).then(function (d) { S.stats.data = d; if (S.tab === 'stats') render(); }).catch(fail); }
    var d = S.stats.data;
    if (!d) { main.appendChild(h('p', { class: 'empty', text: t('loading') })); return; }
    if (!d.totals.allTime) { main.appendChild(h('p', { class: 'empty', text: t('stats_empty') })); main.appendChild(renderBodyWeight(d.bodyWeight || {})); return; }
    var tt = d.totals;
    main.appendChild(h('div', { class: 'section' }, h('h2', { text: t('stats_totals') }),
      h('dl', { class: 'facts' },
        h('dt', { text: t('this_week') }), h('dd', { text: String(tt.thisWeek) }),
        h('dt', { text: t('this_month') }), h('dd', { text: String(tt.thisMonth) }),
        h('dt', { text: t('all_time') }), h('dd', { text: String(tt.allTime) }),
        h('dt', { text: t('per_week') }), h('dd', { text: fmt(tt.perWeekLast4) }),
        h('dt', { text: t('avg_duration') }), h('dd', { text: tt.avgDurationMin == null ? '—' : tt.avgDurationMin + ' ' + t('min') }))));
    main.appendChild(renderBodyWeight(d.bodyWeight || {}));
    var rows = d.exercises.map(function (e) {
      var b = e.best || {}, best;
      if (e.kind === 2) best = b.durationSec != null ? secText(b.durationSec) : '—';
      else if (b.weightKg != null) best = fmt(b.weightKg) + ' × ' + fmt(b.reps);
      else best = b.reps != null ? '× ' + fmt(b.reps) : '—';
      var wt = e.firstWeightKg != null ? fmt(e.firstWeightKg) + ' → ' + fmt(e.latestWeightKg) : '—';
      return h('tr', null,
        h('td', null, h('button', { class: 'linkbtn', type: 'button', onclick: function () { openExerciseHistory(e.exerciseId); } }, nameOf(e.exerciseId, e.name))),
        h('td', { class: 'num', text: String(e.sessions) }), h('td', { class: 'num', text: wt }), h('td', { class: 'num', text: best }),
        h('td', { class: 'num', text: shortDate(e.lastDate) }));
    });
    main.appendChild(h('div', { class: 'section' }, h('h2', { text: t('stats_exercises') }),
      h('div', { class: 'table-wrap' }, h('table', { class: 'stats' },
        h('thead', null, h('tr', null, ['col_exercise', 'col_sessions', 'col_weight', 'col_best', 'col_last'].map(function (k) { return h('th', { text: t(k) }); }))),
        h('tbody', null, rows)))));
  }

  function renderBodyWeight(bw) {
    var sec = h('div', { class: 'section' }, h('h2', { text: t('stats_bw') }));
    if (bw.latestKg != null) {
      var ch = bw.change30Kg;
      sec.appendChild(h('dl', { class: 'facts' },
        h('dt', { text: t('latest') + ' (' + niceDate(bw.latestDate) + ')' }), h('dd', { text: fmt(bw.latestKg) + ' kg' }),
        h('dt', { text: t('change_30') }), h('dd', { text: ch == null ? '—' : (ch > 0 ? '+' : '') + fmt(ch) + ' kg' })));
    }

    var dateIn = h('input', { class: 'input', type: 'date', value: todayStr(), max: todayStr(), 'aria-label': t('date') });
    var kgIn = h('input', { class: 'input', inputmode: 'decimal', placeholder: 'kg', 'aria-label': t('body_weight') });
    sec.appendChild(h('form', { class: 'stack', style: 'margin-top:12px', onsubmit: function (ev) {
      ev.preventDefault();
      var kg = parseNum(kgIn.value);
      if (kg == null || isNaN(kg) || kg < 20 || kg > 300) { toast(t('bad_number', { v: kgIn.value }), true); kgIn.focus(); return; }
      api('bodyweight-save', null, { date: dateIn.value || todayStr(), weightKg: kg }).then(function () {
        toast(t('bw_saved')); S.stats = null; return refreshStart();
      }).then(render).catch(fail);
    } }, h('h2', { style: 'font-size:0.95rem', text: t('bw_add') }),
      h('div', { class: 'start-grid' }, dateIn, kgIn),
      h('button', { class: 'btn small', type: 'submit' }, t('save'))));

    var hist = bw.history || [];
    sec.appendChild(h('h2', { style: 'font-size:0.95rem;margin:16px 0 6px', text: t('bw_history') }));
    if (!hist.length) { sec.appendChild(h('p', { class: 'muted small', text: t('bw_none') })); return sec; }
    var list = h('div', { class: 'list' });
    hist.forEach(function (e, i) {
      var prev = hist[i + 1];
      var diff = prev ? Math.round((e.weightKg - prev.weightKg) * 100) / 100 : null;
      var row = h('div', { class: 'item spread', style: 'padding:6px 2px' },
        h('span', null, niceDate(e.date)),
        h('span', { class: 'row', style: 'gap:8px' },
          diff != null && diff !== 0 ? h('span', { class: 'muted small', text: (diff > 0 ? '+' : '') + fmt(diff) }) : null,
          h('strong', { text: fmt(e.weightKg) + ' kg' }),
          h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('delete'), onclick: function () { S.bwConfirm = e.id; render(); } }, icon('x'))));
      list.appendChild(row);
      if (S.bwConfirm === e.id) {
        list.appendChild(h('div', { class: 'confirm', style: 'margin:6px 0' }, h('span', { style: 'flex:1', text: niceDate(e.date) + ' — ' + fmt(e.weightKg) + ' kg' }),
          h('button', { class: 'btn small danger', type: 'button', onclick: function () {
            api('bodyweight-delete', null, { id: e.id }).then(function () { S.bwConfirm = null; S.stats = null; toast(t('deleted')); return refreshStart(); }).then(render).catch(fail);
          } }, t('delete')),
          h('button', { class: 'btn small', type: 'button', onclick: function () { S.bwConfirm = null; render(); } }, t('cancel'))));
      }
    });
    sec.appendChild(list);
    return sec;
  }

  // ===================================================================== Export
  function exportParams() {
    var r = S.exportRange, today = todayStr();
    if (r === 'since') return { since: 'last' };
    if (r === 'last') { var lw = S.start && S.start.lastWorkout; return lw ? { from: lw.date, to: lw.date } : { from: today, to: today }; }
    if (r === 'custom') return { from: S.exportFrom || addDays(today, -13), to: S.exportTo || today };
    var n = { d7: 7, d14: 14, d30: 30 }[r] || 7;
    return { from: addDays(today, -(n - 1)), to: today };
  }

  function buildExportText(data, question) {
    var ws = data.workouts.slice();
    if (S.exportRange === 'last' && ws.length > 1) ws = ws.slice(0, 1);
    if (!ws.length) return '';
    var dates = ws.map(function (w) { return w.date; }).sort();
    var out = [t('ex_log_title', { from: dates[0], to: dates[dates.length - 1], n: ws.length }), ''];
    var anyForm = false;
    ws.forEach(function (w) {
      out.push('## ' + w.date + ' (' + weekday(w.date) + ') — ' + (w.templateName || t('custom_workout')));
      var meta = [];
      if (w.durationMin) meta.push(t('ex_duration', { n: w.durationMin }));
      if (w.bodyWeightKg != null) meta.push(t('ex_bw', { n: fmt(w.bodyWeightKg) }));
      if (meta.length) out.push(meta.join(' · '));
      w.exercises.forEach(function (e) {
        if (e.sets.some(function (s) { return s.formBroke; })) anyForm = true;
        var line = '- ' + nameOf(e.exerciseId, e.name) + ': ' + (e.sets.length ? formatSets(e.sets, e.kind, { notes: true, unit: true }) : '—');
        out.push(line);
        if (e.comment) out.push('  ' + t('ex_comment') + ': ' + e.comment);
        if (e.nextTarget) out.push('  ' + t('ex_next') + ': ' + e.nextTarget);
      });
      if (w.comment) out.push(t('ex_session') + ': ' + w.comment);
      out.push('');
    });
    if (anyForm) out.push('(' + t('form_mark') + ')', '');
    if (question && question.trim()) out.push('---', t('ex_question'), question.trim());
    return out.join('\n').trim() + '\n';
  }

  function renderExport(main) {
    setTitle('title_export');
    var params = exportParams();
    var key = JSON.stringify(params);
    if (!S.exp || S.exp.key !== key) {
      S.exp = { key: key, data: null };
      api('export', params).then(function (d) { if (S.exp && S.exp.key === key) { S.exp.data = d; if (S.tab === 'export') render(); } }).catch(fail);
    }

    var chips = h('div', { class: 'chips' });
    [['since', 'since_last'], ['last', 'last_one'], ['d7', 'd7'], ['d14', 'd14'], ['d30', 'd30'], ['custom', 'custom']].forEach(function (c) {
      chips.appendChild(h('button', { class: 'chip', type: 'button', 'aria-pressed': S.exportRange === c[0] ? 'true' : 'false',
        onclick: function () { S.exportRange = c[0]; store.set('gym.exportRange', c[0]); render(); } }, t(c[1])));
    });
    main.appendChild(h('div', { class: 'group-head' }, h('h2', { class: 'group-title', text: t('sec_claude') }),
      h('p', { class: 'muted small', text: t('sec_claude_help') })));
    var rangeSec = h('div', { class: 'section' }, h('h3', { class: 'sub', text: t('range') }), chips);
    if (S.exportRange === 'custom') {
      var f = h('input', { class: 'input', type: 'date', value: params.from, onchange: function () { S.exportFrom = f.value; render(); } });
      var to = h('input', { class: 'input', type: 'date', value: params.to, onchange: function () { S.exportTo = to.value; render(); } });
      rangeSec.appendChild(h('div', { class: 'start-grid', style: 'margin-top:10px' },
        h('label', { class: 'field' }, h('span', { text: t('from') }), f), h('label', { class: 'field' }, h('span', { text: t('to') }), to)));
    }
    if (S.exp.data) rangeSec.appendChild(h('p', { class: 'muted small', style: 'margin-top:8px' },
      S.exp.data.lastExportAt ? t('last_export', { when: relTime(S.exp.data.lastExportAt) }) : t('never_exported')));
    main.appendChild(rangeSec);

    var q = h('textarea', { class: 'textarea', placeholder: t('question_ph'), value: store.get('gym.question') || '' });
    var pre = h('pre', { class: 'preview', tabindex: '0' });
    function update() {
      store.set('gym.question', q.value);
      pre.textContent = S.exp.data ? (buildExportText(S.exp.data, q.value) || t('no_export')) : t('loading');
    }
    q.addEventListener('input', update);
    update();
    main.appendChild(h('div', { class: 'section' }, h('label', { class: 'field' }, h('span', { text: t('question') }), q)));

    var copyBtn = h('button', { class: 'btn primary block', type: 'button' }, t('copy'));
    copyBtn.addEventListener('click', function () {
      var text = S.exp.data ? buildExportText(S.exp.data, q.value) : '';
      if (!text) { toast(t('no_export'), true); return; }
      copyText(text, pre).then(function (ok) {
        if (!ok) { toast(t('copy_failed'), true); return; }
        copyBtn.textContent = t('copied');
        setTimeout(function () { copyBtn.textContent = t('copy'); }, 2000);
        api('export-mark', null, {}).then(function (r) { if (S.exp && S.exp.data) S.exp.data.lastExportAt = r.lastExportAt; }).catch(function () { });
      });
    });
    main.appendChild(h('div', { class: 'section stack' }, copyBtn, h('h3', { class: 'sub', text: t('preview') }), pre));

    main.appendChild(renderTemplatesSettings());
    main.appendChild(renderData());
    main.appendChild(renderAccount());
    if (S.user && S.user.isOwner) main.appendChild(renderUsers());
  }

  function copyText(text, pre) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text, pre); });
    }
    return Promise.resolve(fallbackCopy(text, pre));
  }
  function fallbackCopy(text, pre) {
    var ta = h('textarea', { style: 'position:fixed;left:-9999px;top:0', readonly: true, value: text });
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    if (!ok && pre) { var r = document.createRange(); r.selectNodeContents(pre); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
    return ok;
  }
  function mockBackup() { api('backup').then(function (d) { pre_download(JSON.stringify(d, null, 2)); }); }
  function pre_download(text) {
    var a = h('a', { href: URL.createObjectURL(new Blob([text], { type: 'application/json' })), download: 'gym-backup.json' });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  }

  // ===================================================================== Settings
  function renderData() {
    var sec = h('div', { class: 'group' }, h('h2', { class: 'group-title', text: t('sec_data') }),
      h('p', { class: 'muted small', text: t('sec_data_help') }),
      h('p', { class: 'section' }, h('a', { class: 'btn small', href: MOCK ? '#' : '/api.ashx?r=backup',
        onclick: MOCK ? function (ev) { ev.preventDefault(); mockBackup(); } : null }, t('backup')),
        ' ', h('button', { class: 'btn small primary', type: 'button', onclick: openAiImport }, t('ai_import'))));
    sec.appendChild(renderImport());
    return sec;
  }

  function renderImport() {
    // The Export view redraws when its data arrives, which would empty a file input; keep the chosen file in state.
    var fileIn = h('input', { type: 'file', accept: '.json,application/json', class: 'input', 'aria-label': t('import_title'),
      onchange: function () { S.importFile = fileIn.files && fileIn.files[0] || null; S.importResult = ''; render(); } });
    var btn = h('button', { class: 'btn small', type: 'button', disabled: S.importBusy }, t('import_btn'));
    btn.addEventListener('click', function () {
      var f = S.importFile;
      if (!f) { toast(t('import_choose'), true); return; }
      var reader = new FileReader();
      reader.onload = function () {
        var data;
        try { data = JSON.parse(reader.result); } catch (e) { toast(t('import_bad'), true); return; }
        S.importBusy = true; S.importResult = t('loading'); render();
        api('import', null, data).then(function (r) {
          S.importResult = t('import_done', { w: r.workoutsAdded, s: r.setsAdded, e: r.exercisesAdded, t: r.templatesAdded, k: r.workoutsSkipped });
          S.importFile = null; S.history = null; S.stats = null; S.exp = null;
          return refreshStart();
        }).catch(function (e) { S.importResult = ''; fail(e); }).then(function () { S.importBusy = false; if (S.tab === 'export') render(); });
      };
      reader.readAsText(f);
    });
    return h('div', { class: 'section stack' }, h('h3', { class: 'sub', text: t('restore_title') }),
      h('p', { class: 'muted small', text: t('import_help') }), fileIn,
      S.importFile ? h('p', { class: 'small', text: S.importFile.name }) : null,
      btn, h('p', { class: 'small', role: 'status', text: S.importResult || '' }));
  }

  function renderTemplatesSettings() {
    var st = S.settings;
    var sec = h('div', { class: 'group' }, h('div', { class: 'spread' }, h('h2', { class: 'group-title', text: t('templates') }),
      h('button', { class: 'btn small', type: 'button', onclick: function () { st.editTpl = { id: null, name: '', exerciseIds: [] }; render(); } }, t('new_template'))));
    if (st.editTpl && !st.editTpl.id) sec.appendChild(templateForm(st.editTpl));
    var list = h('div', { class: 'list', style: 'margin-top:8px' });
    templates().forEach(function (tp) {
      var item = h('div', { class: 'item' });
      item.appendChild(h('button', { class: 'item-toggle', type: 'button', onclick: function () {
        st.editTpl = (st.editTpl && st.editTpl.id === tp.id) ? null : { id: tp.id, name: tp.name, exerciseIds: tp.exerciseIds.slice() }; st.confirmTpl = null; render();
      } }, h('div', { class: 'item-head' }, h('span', { class: 'item-title', text: tp.name }), h('span', { class: 'muted small', text: String(tp.exerciseIds.length) })),
        h('div', { class: 'note', text: tp.exerciseIds.map(function (id) { return nameOf(id, '?'); }).join(', ') })));
      if (st.editTpl && st.editTpl.id === tp.id) item.appendChild(templateForm(st.editTpl));
      list.appendChild(item);
    });
    sec.appendChild(list);
    return sec;
  }

  function templateForm(ed, onClose) {
    var st = S.settings;
    var close = onClose || function () { st.editTpl = null; };
    var nameIn = h('input', { class: 'input', value: ed.name, maxlength: '50', oninput: function () { ed.name = nameIn.value; } });
    var rows = h('div', { class: 'list' });
    ed.exerciseIds.forEach(function (id, i) {
      var e = exerciseById(id);
      rows.appendChild(h('div', { class: 'item spread', style: 'padding:6px 2px' }, h('span', { text: (i + 1) + '. ' + (e ? nameOf(id, e.name) : '?') }),
        h('span', { class: 'row', style: 'gap:2px' },
          h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('move_up'), disabled: i === 0, onclick: function () { swap(ed.exerciseIds, i, i - 1); render(); } }, icon('up')),
          h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('move_down'), disabled: i === ed.exerciseIds.length - 1, onclick: function () { swap(ed.exerciseIds, i, i + 1); render(); } }, icon('down')),
          h('button', { class: 'iconbtn', type: 'button', 'aria-label': t('remove_ex'), onclick: function () { ed.exerciseIds.splice(i, 1); render(); } }, icon('x')))));
    });
    var sel = exercisePicker(function (r) {
      var c = r.catalogId && CAT ? CAT.byId[r.catalogId] : null;
      (r.custom ? api('exercise-save', null, { name: r.name, kind: r.kind }).then(function (d) { return refreshStart().then(function () { return d.id; }); }) : ensureExercise(r))
        .then(function (id) { if (ed.exerciseIds.indexOf(id) < 0) ed.exerciseIds.push(id); render(); }).catch(fail);
    });

    var form = h('form', { class: 'stack', style: 'margin-top:10px', onsubmit: function (ev) {
      ev.preventDefault();
      if (!ed.name.trim()) { nameIn.focus(); return; }
      api('template-save', null, { id: ed.id, name: ed.name.trim(), exerciseIds: ed.exerciseIds })
        .then(function () { close(); toast(t('saved')); return refreshStart(); }).then(render).catch(fail);
    } },
      h('label', { class: 'field' }, h('span', { text: t('template_name') }), nameIn),
      h('div', null, h('span', { class: 'muted small', text: t('template_exercises') }), rows), sel,
      h('div', { class: 'row' }, h('button', { class: 'btn primary small', type: 'submit' }, t('save')),
        h('button', { class: 'btn small ghost', type: 'button', onclick: function () { close(); render(); } }, t('cancel')),
        ed.id ? h('button', { class: 'btn small danger', type: 'button', onclick: function () { st.confirmTpl = ed.id; render(); } }, t('delete_template')) : null));
    if (ed.id && st.confirmTpl === ed.id) {
      form.appendChild(h('div', { class: 'confirm' }, h('span', { style: 'flex:1', text: t('delete_template_q') }),
        h('button', { class: 'btn small danger', type: 'button', onclick: function () {
          api('template-delete', null, { id: ed.id }).then(function () { close(); st.confirmTpl = null; return refreshStart(); }).then(render).catch(fail);
        } }, t('delete')),
        h('button', { class: 'btn small', type: 'button', onclick: function () { st.confirmTpl = null; render(); } }, t('cancel'))));
    }
    return form;
  }

  function swap(a, i, j) { var x = a[i]; a[i] = a[j]; a[j] = x; }

  // ===================================================================== accounts (PLAN section 15)
  function param(name) { var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(location.search); return m ? decodeURIComponent(m[1]) : null; }
  function dropParam(name) {
    try { var u = new URL(location.href); u.searchParams.delete(name); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash); } catch (e) { }
  }
  function setAuthMode(on) { $('#app').classList.toggle('auth', !!on); }

  // The link people open: invite (new account) or device link (existing account).
  function linkFor(token) { return location.origin + '/?i=' + token; }

  function boot() {
    api('me').then(function (d) {
      S.user = d.user;
      dropParam('i');
      if (S.user.needsSetup) { showAuth('setup'); return; }
      enterApp();
    }).catch(function (e) {
      if (e.status !== 401) { setAuthMode(true); $('#main').innerHTML = ''; append($('#main'), h('p', { class: 'empty', text: e.offline ? t('offline') : t('error', { msg: e.message }) })); return; }
      var tok = param('i');
      if (!tok) { showAuth('login'); return; }
      api('invite-check', { t: tok }).then(function (inv) {
        S.invite = { token: tok, kind: inv.kind, username: inv.username };
        showAuth(inv.kind === 'new' ? 'register' : 'device');
      }).catch(function () { showAuth('invalid'); });
    });
  }

  function enterApp() {
    setAuthMode(false);
    S.auth = null;
    // A draft or unsent workouts in this browser belong to the account that made them.
    var owner = store.get('gym.localUser');
    if (owner != null && owner !== S.user.id) { S.draft = null; S.queue = []; store.del('gym.draft'); store.del('gym.queue'); }
    store.set('gym.localUser', S.user.id);
    refreshStart().then(function () { if (S.start) render(); syncQueue(false); });
  }

  // Called when the API says the session is gone (logged out elsewhere, removed device).
  function sessionLost() {
    if (S.auth) return;
    S.user = null; S.start = null; S.overlay = null; S.tab = 'log';
    showAuth('login');
  }

  function showAuth(mode) {
    S.auth = mode;
    setAuthMode(true);
    renderAuth();
  }

  function authError(e) {
    if (e.offline) return t('offline');
    if (e.status === 401) return t('login_wrong');
    if (e.status === 429) { var m = /(\d+)/.exec(e.message || ''); return t('login_locked', { n: m ? m[1] : '?' }); }
    if (e.status === 409) return t('user_taken');
    if (e.status === 404) return t('link_invalid');
    return e.message;
  }

  function pinInput(label) {
    return h('input', { class: 'input pin', type: 'password', inputmode: 'numeric', pattern: '[0-9]*', maxlength: '4', autocomplete: 'off', 'aria-label': label, placeholder: '••••' });
  }

  function renderAuth() {
    renderChrome();
    var main = $('#main');
    main.innerHTML = '';
    var mode = S.auth;
    var box = h('div', { class: 'auth-box' });
    main.appendChild(box);
    var msg = h('p', { class: 'auth-msg', role: 'alert' });

    if (mode === 'invalid') {
      setTitle('auth_login_title');
      append(box, [h('p', { class: 'auth-lead', text: t('link_invalid') }),
        h('button', { class: 'btn primary block', type: 'button', onclick: function () { dropParam('i'); showAuth('login'); } }, t('to_login'))]);
      return;
    }

    if (mode === 'device') {
      setTitle('dev_title');
      var go = h('button', { class: 'btn primary block', type: 'button' }, t('dev_btn', { u: S.invite.username || '' }));
      go.addEventListener('click', function () {
        go.disabled = true;
        api('redeem', null, { token: S.invite.token }).then(function (d) { S.user = d.user; dropParam('i'); if (d.user.needsSetup) showAuth('setup'); else enterApp(); })
          .catch(function (e) { go.disabled = false; msg.textContent = authError(e); });
      });
      append(box, [h('p', { class: 'auth-lead', text: t('dev_help', { u: S.invite.username || '' }) }), go, msg]);
      return;
    }

    if (mode === 'login') {
      setTitle('auth_login_title');
      var userIn = h('input', { class: 'input', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: '24' });
      var pinIn = pinInput(t('pin'));
      var btn = h('button', { class: 'btn primary block', type: 'submit' }, t('login_btn'));
      append(box, h('form', { class: 'stack', onsubmit: function (ev) {
        ev.preventDefault();
        msg.textContent = '';
        btn.disabled = true;
        api('login', null, { username: userIn.value.trim(), pin: pinIn.value }).then(function (d) {
          S.user = d.user; if (d.user.needsSetup) showAuth('setup'); else enterApp();
        }).catch(function (e) { btn.disabled = false; pinIn.value = ''; msg.textContent = authError(e); });
      } },
        h('label', { class: 'field' }, h('span', { text: t('username') }), userIn),
        h('label', { class: 'field' }, h('span', { text: t('pin') }), pinIn), btn, msg,
        h('p', { class: 'muted small', text: t('login_note') })));
      setTimeout(function () { userIn.focus(); }, 0);
      return;
    }

    if (mode === 'register' || mode === 'setup') {
      setTitle(mode === 'register' ? 'reg_title' : 'setup_title');
      var uIn = h('input', { class: 'input', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', maxlength: '24' });
      var uHint = h('p', { class: 'field-hint small' });
      var p1 = pinInput(t('pin')), p2 = pinInput(t('pin_again'));
      var submit = h('button', { class: 'btn primary block', type: 'submit' }, t(mode === 'register' ? 'reg_btn' : 'setup_btn'));
      var checkTimer = null;
      uIn.addEventListener('input', function () {
        clearTimeout(checkTimer);
        var v = uIn.value.trim();
        uHint.textContent = ''; uHint.className = 'field-hint small';
        if (!v) return;
        if (!/^[\p{L}\p{N}._-]{3,24}$/u.test(v)) { uHint.textContent = t('user_bad'); uHint.className = 'field-hint small bad'; return; }
        if (mode !== 'register') return;
        checkTimer = setTimeout(function () {
          api('invite-check', { t: S.invite.token, u: v }).then(function (r) {
            if (uIn.value.trim() !== v) return;
            uHint.textContent = r.usernameFree ? t('user_ok') : t('user_taken');
            uHint.className = 'field-hint small ' + (r.usernameFree ? 'good' : 'bad');
          }).catch(function () { });
        }, 350);
      });
      append(box, h('form', { class: 'stack', onsubmit: function (ev) {
        ev.preventDefault();
        msg.textContent = '';
        var u = uIn.value.trim();
        if (!/^[\p{L}\p{N}._-]{3,24}$/u.test(u)) { msg.textContent = t('user_bad'); uIn.focus(); return; }
        if (!/^\d{4}$/.test(p1.value)) { msg.textContent = t('pin_bad'); p1.focus(); return; }
        if (p1.value !== p2.value) { msg.textContent = t('pin_mismatch'); p2.value = ''; p2.focus(); return; }
        submit.disabled = true;
        var call = mode === 'register' ? api('register', null, { token: S.invite.token, username: u, pin: p1.value }) : api('onboard', null, { username: u, pin: p1.value });
        call.then(function (d) {
          S.user = d.user; dropParam('i');
          if (mode === 'register') { S.onboard = { program: 'full' }; showAuth('welcome'); } else enterApp();
        }).catch(function (e) { submit.disabled = false; msg.textContent = authError(e); });
      } },
        h('p', { class: 'muted', text: t(mode === 'register' ? 'reg_help' : 'setup_help') }),
        h('label', { class: 'field' }, h('span', { text: t('username') }), uIn), uHint,
        h('div', { class: 'start-grid' }, h('label', { class: 'field' }, h('span', { text: t('pin') }), p1), h('label', { class: 'field' }, h('span', { text: t('pin_again') }), p2)),
        submit, msg));
      setTimeout(function () { uIn.focus(); }, 0);
      return;
    }

    if (mode === 'welcome') renderWelcome(box);
  }

  // ---- onboarding screen 2: starting program + history import ----
  var PROGRAMS = {
    full: [['Full body A', 'Tüm vücut A', ['back-squat', 'bench-press', 'barbell-row', 'dumbbell-lateral-raise', 'cable-curl', 'triceps-pushdown', 'plank']],
           ['Full body B', 'Tüm vücut B', ['romanian-deadlift', 'overhead-press', 'lat-pulldown', 'incline-dumbbell-press', 'lying-leg-curl', 'hammer-curl', 'hanging-knee-raise']]],
    ul: [['Upper A', 'Üst vücut A', ['bench-press', 'barbell-row', 'overhead-press', 'lat-pulldown', 'cable-curl', 'triceps-pushdown']],
         ['Lower A', 'Alt vücut A', ['back-squat', 'romanian-deadlift', 'leg-press', 'lying-leg-curl', 'standing-calf-raise', 'hanging-knee-raise']],
         ['Upper B', 'Üst vücut B', ['incline-dumbbell-press', 'chest-supported-row', 'dumbbell-shoulder-press', 'wide-grip-lat-pulldown', 'hammer-curl', 'overhead-cable-extension']],
         ['Lower B', 'Alt vücut B', ['deadlift', 'bulgarian-split-squat', 'leg-extension', 'seated-leg-curl', 'seated-calf-raise', 'cable-crunch']]],
    ppl: [['Push', 'İtiş', ['bench-press', 'incline-dumbbell-press', 'overhead-press', 'dumbbell-lateral-raise', 'triceps-pushdown', 'overhead-cable-extension']],
          ['Pull', 'Çekiş', ['lat-pulldown', 'barbell-row', 'seated-cable-row', 'face-pull', 'barbell-curl', 'hammer-curl']],
          ['Legs', 'Bacak', ['back-squat', 'romanian-deadlift', 'leg-press', 'leg-extension', 'lying-leg-curl', 'standing-calf-raise']]],
    cal: [['Calisthenics A', 'Kalistenik A', ['negative-pull-up', 'push-up', 'inverted-row', 'bodyweight-squat', 'plank']],
          ['Calisthenics B', 'Kalistenik B', ['dead-hang', 'pike-push-up', 'bench-dip', 'reverse-lunge', 'glute-bridge', 'hollow-hold']]]
  };

  function applyProgram(key) {
    var prog = PROGRAMS[key];
    if (!prog || !CAT) return Promise.resolve();
    var seen = {}, exs = [];
    prog.forEach(function (tp) { tp[2].forEach(function (id) { var c = CAT.byId[id]; if (c && !seen[id]) { seen[id] = 1; exs.push({ name: c.en, kind: c.kind, catalogId: id }); } }); });
    return api('import', null, { format: 'gym-helper-import-1', exercises: exs,
      templates: prog.map(function (tp) { return { name: lang === 'tr' ? tp[1] : tp[0], exercises: tp[2].filter(function (id) { return CAT.byId[id]; }).map(function (id) { return CAT.byId[id].en; }) }; }) });
  }

  function renderWelcome(box) {
    setTitle('welcome_title');
    var ob = S.onboard || (S.onboard = { program: 'full' });
    var cards = h('div', { class: 'choice-list', role: 'radiogroup', 'aria-label': t('prog_title') });
    ['full', 'ul', 'ppl', 'cal', 'none'].forEach(function (k) {
      var names = k === 'none' ? '' : PROGRAMS[k].map(function (tp) { return lang === 'tr' ? tp[1] : tp[0]; }).join(' · ');
      cards.appendChild(h('button', { class: 'choice', type: 'button', role: 'radio', 'aria-checked': ob.program === k ? 'true' : 'false',
        onclick: function () { ob.program = k; renderAuth(); } }, h('span', { class: 'choice-title', text: t('prog_' + k) }), names ? h('span', { class: 'choice-sub', text: names }) : null));
    });
    function finish(thenImport) {
      buttons.forEach(function (b) { b.disabled = true; });
      applyProgram(ob.program).then(function () {
        S.onboard = null;
        enterApp();
        if (thenImport) { S.tab = 'export'; openAiImport(); }
      }).catch(function (e) { buttons.forEach(function (b) { b.disabled = false; }); fail(e); });
    }
    var buttons = [
      h('button', { class: 'btn primary', type: 'button', onclick: function () { finish(true); } }, t('hist_now')),
      h('button', { class: 'btn', type: 'button', onclick: function () { finish(false); } }, t('hist_later'))
    ];
    append(box, [
      h('h3', { class: 'sub', text: t('prog_title') }), h('p', { class: 'muted small', text: t('prog_help') }), cards,
      h('h3', { class: 'sub', style: 'margin-top:22px', text: t('hist_title') }), h('p', { class: 'muted small', text: t('hist_help') }),
      h('div', { class: 'row' }, buttons)]);
  }

  // ---- Tools: Account ----
  function shareLink(token, expiresAt, help) {
    var url = linkFor(token);
    var input = h('input', { class: 'input', readonly: true, value: url, onfocus: function () { input.select(); } });
    var btn = h('button', { class: 'btn small primary', type: 'button' }, t('copy_link'));
    btn.addEventListener('click', function () { copyText(url, null).then(function (ok) { toast(ok ? t('link_copied') : t('copy_failed'), !ok); }); });
    return h('div', { class: 'notice stack', style: 'margin-top:10px' }, h('p', { class: 'small', text: help }), input,
      h('div', { class: 'spread' }, h('span', { class: 'muted small', text: t('valid_until', { when: relTime(expiresAt) }) }), btn));
  }

  function renderAccount() {
    var st = S.settings;
    var sec = h('div', { class: 'group' }, h('h2', { class: 'group-title', text: t('sec_account') }));
    if (!st.account) { st.account = 'loading'; api('account').then(function (d) { st.account = d; if (S.tab === 'export') render(); }).catch(fail); }
    if (st.account === 'loading') { sec.appendChild(h('p', { class: 'muted', text: t('loading') })); return sec; }
    var acc = st.account;
    sec.appendChild(h('p', { text: t('logged_in_as', { u: acc.user.username }) + (acc.user.isOwner ? ' · ' + t('owner_tag') : '') }));

    // change PIN
    if (st.pinOpen) {
      var p1 = pinInput(t('new_pin')), p2 = pinInput(t('pin_again'));
      var pmsg = h('p', { class: 'auth-msg', role: 'alert' });
      sec.appendChild(h('form', { class: 'stack section', onsubmit: function (ev) {
        ev.preventDefault();
        if (!/^\d{4}$/.test(p1.value)) { pmsg.textContent = t('pin_bad'); return; }
        if (p1.value !== p2.value) { pmsg.textContent = t('pin_mismatch'); return; }
        api('pin-change', null, { pin: p1.value }).then(function () { st.pinOpen = false; toast(t('pin_changed')); render(); }).catch(fail);
      } }, h('div', { class: 'start-grid' }, h('label', { class: 'field' }, h('span', { text: t('new_pin') }), p1), h('label', { class: 'field' }, h('span', { text: t('pin_again') }), p2)),
        pmsg, h('div', { class: 'row' }, h('button', { class: 'btn small primary', type: 'submit' }, t('save')),
          h('button', { class: 'btn small ghost', type: 'button', onclick: function () { st.pinOpen = false; render(); } }, t('cancel')))));
    }
    sec.appendChild(h('div', { class: 'row section' },
      st.pinOpen ? null : h('button', { class: 'btn small', type: 'button', onclick: function () { st.pinOpen = true; render(); } }, t('change_pin')),
      h('button', { class: 'btn small', type: 'button', onclick: function () {
        api('device-link', null, {}).then(function (d) { st.deviceLink = d; render(); }).catch(fail);
      } }, t('add_device'))));
    if (st.deviceLink) sec.appendChild(shareLink(st.deviceLink.token, st.deviceLink.expiresAt, t('add_device_help')));

    // sessions
    sec.appendChild(h('h3', { class: 'sub', style: 'margin-top:18px', text: t('sessions') }));
    var list = h('div', { class: 'list' });
    acc.sessions.forEach(function (sv) {
      var item = h('div', { class: 'item' },
        h('div', { class: 'item-head' },
          h('span', null, h('span', { class: 'item-title', text: sv.label || '—' }), sv.current ? h('span', { class: 'muted small', text: ' · ' + t('this_device') }) : null),
          sv.current ? null : h('button', { class: 'btn small danger', type: 'button', onclick: function () { st.confirmSession = sv.id; render(); } }, t('remove'))),
        h('div', { class: 'note', text: t('last_seen', { when: relTime(sv.lastSeenAt) }) }));
      if (st.confirmSession === sv.id) {
        item.appendChild(h('div', { class: 'confirm', style: 'margin-top:8px' }, h('span', { style: 'flex:1', text: t('remove_device_q') }),
          h('button', { class: 'btn small danger', type: 'button', onclick: function () {
            api('session-delete', null, { id: sv.id }).then(function () { st.confirmSession = null; st.account = null; render(); }).catch(fail);
          } }, t('remove')),
          h('button', { class: 'btn small', type: 'button', onclick: function () { st.confirmSession = null; render(); } }, t('cancel'))));
      }
      list.appendChild(item);
    });
    sec.appendChild(list);

    // log out (both ask first)
    function askLeave(route, question, okLabel) {
      if (S.queue.length) { toast(t('not_synced', { n: S.queue.length }), true); return; }
      confirmDialog(question, okLabel, function () { leave(route); });
    }
    sec.appendChild(h('div', { class: 'row section' },
      h('button', { class: 'btn small', type: 'button', onclick: function () { askLeave('logout', t('logout_q'), t('logout')); } }, t('logout')),
      h('button', { class: 'btn small danger', type: 'button', onclick: function () { askLeave('logout-all', t('logout_all_q'), t('logout_all')); } }, t('logout_all'))));
    return sec;
  }

  // A small "are you sure?" popup. Cancel has focus, so Enter or a stray tap does not confirm.
  function confirmDialog(text, okLabel, onOk) {
    var dlg = h('dialog', { class: 'dialog' });
    if (typeof dlg.showModal !== 'function') { if (window.confirm(text)) onOk(); return; }
    var cancel = h('button', { class: 'btn', type: 'button' }, t('cancel'));
    var ok = h('button', { class: 'btn danger', type: 'button' }, okLabel);
    dlg.appendChild(h('div', { class: 'dialog-body' }, h('p', { class: 'dialog-text', text: text }), h('div', { class: 'dialog-actions' }, cancel, ok)));
    function close() { if (dlg.open) dlg.close(); if (dlg.parentNode) dlg.parentNode.removeChild(dlg); }
    cancel.addEventListener('click', close);
    ok.addEventListener('click', function () { close(); onOk(); });
    dlg.addEventListener('close', close);                                             // Esc
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) close(); });  // tap outside
    document.body.appendChild(dlg);
    dlg.showModal();
    cancel.focus();
  }

  function leave(route) {
    if (S.queue.length) { toast(t('not_synced', { n: S.queue.length }), true); return; }
    api(route, null, {}).then(function () {
      S.settings = { editEx: null, editTpl: null }; S.user = null; S.start = null; S.history = null; S.stats = null; S.exp = null; S.overlay = null;
      S.draft = null; store.del('gym.draft'); S.tab = 'log';
      showAuth('login');
    }).catch(fail);
  }

  // ---- Tools: Users (owner) ----
  function renderUsers() {
    var st = S.settings;
    var sec = h('div', { class: 'group' }, h('div', { class: 'spread' }, h('h2', { class: 'group-title', text: t('sec_users') }),
      h('button', { class: 'btn small', type: 'button', onclick: function () {
        api('invite-create', null, {}).then(function (d) { st.newInvite = d; st.users = null; render(); }).catch(fail);
      } }, t('invite_btn'))));
    if (st.newInvite) sec.appendChild(shareLink(st.newInvite.token, st.newInvite.expiresAt, t('invite_help')));
    if (!st.users) { st.users = 'loading'; api('users').then(function (d) { st.users = d; if (S.tab === 'export') render(); }).catch(fail); }
    if (st.users === 'loading') { sec.appendChild(h('p', { class: 'muted', text: t('loading') })); return sec; }

    if (st.users.invites.length) {
      sec.appendChild(h('h3', { class: 'sub', style: 'margin-top:16px', text: t('pending_invites') }));
      var il = h('div', { class: 'list' });
      st.users.invites.forEach(function (iv) {
        il.appendChild(h('div', { class: 'item spread' },
          h('span', { class: 'small', text: t('created', { when: relTime(iv.createdAt) }) + ' · ' + t('valid_until', { when: relTime(iv.expiresAt) }) }),
          h('button', { class: 'btn small', type: 'button', onclick: function () {
            api('invite-revoke', null, { id: iv.id }).then(function () { st.users = null; st.newInvite = null; render(); }).catch(fail);
          } }, t('revoke'))));
      });
      sec.appendChild(il);
    }

    var ul = h('div', { class: 'list', style: 'margin-top:12px' });
    st.users.users.forEach(function (u) {
      var item = h('div', { class: 'item' },
        h('div', { class: 'item-head' }, h('span', { class: 'item-title', text: u.username || t('no_username') }),
          h('span', { class: 'muted small', text: (u.isOwner ? t('owner_tag') + ' · ' : '') + t('user_workouts', { n: u.workouts }) })),
        h('div', { class: 'note', text: t('created', { when: relTime(u.createdAt) }) + ' · ' + t('last_seen', { when: relTime(u.lastSeenAt) }) }));
      if (u.warning || u.lockedUntil) item.appendChild(h('p', { class: 'warn-line small', text: t('locked_warn') + ' (' + u.failedCount + ')' }));
      if (!u.isOwner) {
        item.appendChild(h('div', { class: 'actions' },
          h('button', { class: 'btn small', type: 'button', onclick: function () {
            api('user-recovery', null, { id: u.id }).then(function (d) { st.recovery = { userId: u.id, token: d.token, expiresAt: d.expiresAt }; render(); }).catch(fail);
          } }, t('recovery')),
          (u.failedCount || u.lockedUntil) ? h('button', { class: 'btn small', type: 'button', onclick: function () {
            api('user-unlock', null, { id: u.id }).then(function () { st.users = null; render(); }).catch(fail);
          } }, t('unlock')) : null));
        if (st.recovery && st.recovery.userId === u.id) item.appendChild(shareLink(st.recovery.token, st.recovery.expiresAt, t('recovery_help', { u: u.username || '' })));
      }
      ul.appendChild(item);
    });
    sec.appendChild(ul);
    return sec;
  }

  // ---- History import with an AI chatbot ----
  function aiPrompt() {
    var year = new Date().getFullYear();
    return [
      'Convert my workout notes (below) into JSON for a workout tracker. Reply with ONLY one JSON code block, nothing else.',
      '',
      'Format:',
      '{',
      '  "workouts": [',
      '    { "date": "YYYY-MM-DD", "comment": "optional note about the whole session",',
      '      "exercises": [',
      '        { "name": "Bench press", "comment": "optional note about this exercise",',
      '          "sets": [ { "weightKg": 45, "reps": 8 }, { "weightKg": 45, "reps": 7.5, "note": "optional note about this set" } ] },',
      '        { "name": "Pull-up", "sets": [ { "reps": 10 } ] },',
      '        { "name": "Plank", "sets": [ { "seconds": 60 } ] }',
      '      ] }',
      '  ],',
      '  "bodyWeights": [ { "date": "YYYY-MM-DD", "kg": 75.5 } ],',
      '  "warnings": [ "anything you were unsure about, with the original line" ]',
      '}',
      '',
      'Rules:',
      '- One workout per training day/session. Dates as YYYY-MM-DD. If the year is missing, work it out from the order of the notes; if that is impossible, use ' + year + '.',
      '- One object per set. "10,9,8" means three sets of 10, 9 and 8 reps. In "8x3" or "3x8", the smaller number is usually the number of sets; decide from how the notes are written and add a warning when unsure.',
      '- A weight applies to the reps after it until a new weight appears. Weights in kg; convert pounds to kg (round to 0.5). Leave out weightKg for bodyweight exercises.',
      '- Half reps (like 7.5) are allowed. Timed sets use "seconds".',
      '- Exercise names: use the common English gym name (e.g. "Lat pulldown", "Dumbbell lateral raise", "Romanian deadlift", "Push-up"), the same name every time for the same exercise. If you cannot tell what an exercise is, keep the original wording.',
      '- Keep my own comments in "comment" or "note", in their original language. Do not invent, summarize or leave out any data.',
      '- Add body weights only if the notes mention them.',
      '',
      'My notes:',
      ''
    ].join('\n');
  }

  function openAiImport() {
    S.overlay = { type: 'aiimport', answer: '', parsed: null, map: null, picking: null, busy: false };
    render(); window.scrollTo(0, 0);
  }

  function hash8(s) { var h1 = 5381; for (var i = 0; i < s.length; i++) h1 = ((h1 << 5) + h1 + s.charCodeAt(i)) >>> 0; return ('0000000' + h1.toString(16)).slice(-8); }

  // Reads the chatbot's answer: finds the JSON, keeps only valid entries, counts what was skipped.
  function parseAiAnswer(text) {
    var a = text.indexOf('{'), b = text.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    var data;
    try { data = JSON.parse(text.slice(a, b + 1)); } catch (e) { return null; }
    if (!data || !Array.isArray(data.workouts)) return null;
    var skipped = 0, workouts = [];
    function num(v) { if (v == null || v === '') return null; var n = Number(String(v).replace(',', '.')); return isFinite(n) ? n : NaN; }
    function str(v, max) { return typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : null; }
    data.workouts.slice(0, 3000).forEach(function (w) {
      if (!w || !/^\d{4}-\d{2}-\d{2}$/.test(w.date || '') || isNaN(parseDate(w.date).getTime())) { skipped++; return; }
      var exs = [];
      (Array.isArray(w.exercises) ? w.exercises : []).forEach(function (e) {
        var name = e && str(e.name, 100);
        if (!name) { skipped++; return; }
        var sets = [];
        (Array.isArray(e.sets) ? e.sets : []).forEach(function (st) {
          var reps = num(st && st.reps), kg = num(st && st.weightKg), sec = num(st && st.seconds);
          if (isNaN(reps) || isNaN(kg) || isNaN(sec)) { skipped++; return; }
          if (reps != null) reps = Math.round(reps * 2) / 2;
          if ((reps == null || reps < 0.5 || reps > 999) && (sec == null || sec < 1 || sec > 3600)) { skipped++; return; }
          if (kg != null && (kg < 0 || kg > 999)) { skipped++; return; }
          sets.push({ weightKg: kg, reps: reps != null && reps >= 0.5 ? reps : null, durationSec: sec != null ? Math.round(sec) : null, note: str(st.note, 200) });
        });
        var comment = str(e.comment, 4000);
        if (sets.length || comment) exs.push({ name: name, comment: comment, sets: sets });
      });
      if (exs.length) workouts.push({ date: w.date, comment: str(w.comment, 4000), exercises: exs });
      else skipped++;
    });
    var bws = (Array.isArray(data.bodyWeights) ? data.bodyWeights : []).filter(function (x) {
      var kg = x && num(x.kg); return x && /^\d{4}-\d{2}-\d{2}$/.test(x.date || '') && kg >= 20 && kg <= 300;
    }).map(function (x) { return { date: x.date, weightKg: num(x.kg) }; });
    var warnings = (Array.isArray(data.warnings) ? data.warnings : []).filter(function (x) { return typeof x === 'string'; }).slice(0, 50);
    if (!workouts.length) return null;
    return { workouts: workouts, bodyWeights: bws, warnings: warnings, skipped: skipped };
  }

  // Names the chatbot wrote for the same exercise ("Bench press", "bench press", "Bench Press ") count as one.
  function nameKey(n) { var k = CAT ? CAT.fold(n) : n.toLocaleLowerCase().trim(); return k || n.toLocaleLowerCase(); }

  // An own exercise linked to a catalog entry wins over the bare catalog entry, so both end up as one row.
  function normMapping(m) {
    if (m.type === 'cat') { var mine = exercises().filter(function (e) { return e.catalogId === m.catalogId; })[0]; if (mine) return { type: 'own', exerciseId: mine.id, guess: m.guess }; }
    return m;
  }

  function guessMapping(name, spellings) {
    var lows = spellings.map(function (x) { return x.toLocaleLowerCase(); });
    var own = exercises().filter(function (e) {
      return lows.indexOf(e.name.toLocaleLowerCase()) >= 0 || (e.aliases || []).some(function (a) { return lows.indexOf(a.toLocaleLowerCase()) >= 0; });
    })[0];
    if (own) return { type: 'own', exerciseId: own.id };
    for (var i = 0; CAT && i < spellings.length; i++) { var c = CAT.findByName(spellings[i]); if (c) return normMapping({ type: 'cat', catalogId: c.id }); }
    var top = CAT ? CAT.search(name, exercises(), lang, 1)[0] : null;
    if (top) return top.exerciseId ? { type: 'own', exerciseId: top.exerciseId, guess: true } : normMapping({ type: 'cat', catalogId: top.catalogId, guess: true });
    return { type: 'new' };
  }

  // One group per exercise name (spellings merged), each with what it should become.
  function initialMapping(parsed) {
    var groups = {}, order = [];
    parsed.workouts.forEach(function (w, wi) {
      w.exercises.forEach(function (e) {
        var k = nameKey(e.name), g = groups[k];
        if (!g) { g = groups[k] = { key: k, spell: {}, ws: {}, sets: [] }; order.push(k); }
        g.spell[e.name] = (g.spell[e.name] || 0) + 1;
        g.ws[wi] = 1;
        Array.prototype.push.apply(g.sets, e.sets);
      });
    });
    order.forEach(function (k) {
      var g = groups[k];
      g.spellings = Object.keys(g.spell).sort(function (x, y) { return g.spell[y] - g.spell[x]; });
      g.name = g.spellings[0];
      g.map = guessMapping(g.name, g.spellings);
    });
    return { groups: groups, order: order };
  }

  function targetKey(g) { var m = g.map; return m.type === 'own' ? 'o' + m.exerciseId : m.type === 'cat' ? 'c' + m.catalogId : 'n' + g.key; }

  // Rows for the screen: one per target exercise. Guesses and new exercises first, they need a look.
  function mappingRows(o) {
    var rows = {}, list = [];
    o.map.order.forEach(function (k) {
      var g = o.map.groups[k], tk = targetKey(g), r = rows[tk];
      if (!r) { r = rows[tk] = { key: tk, groups: [], ws: {}, guess: false, map: g.map }; list.push(r); }
      r.groups.push(g); if (g.map.guess) r.guess = true;
      Object.keys(g.ws).forEach(function (wi) { r.ws[wi] = 1; });
    });
    list.forEach(function (r) { r.count = Object.keys(r.ws).length; });
    function rank(r) { return r.guess ? 0 : r.map.type === 'new' ? 1 : 2; }
    return list.map(function (r, i) { r.i = i; return r; }).sort(function (x, y) { return rank(x) - rank(y) || x.i - y.i; });
  }

  function mappingLabel(m) {
    if (m.type === 'own') return nameOf(m.exerciseId, '?');
    if (m.type === 'cat') { var c = CAT.byId[m.catalogId]; return c ? (lang === 'tr' ? c.tr : c.en) : '?'; }
    return t('ai_own_new');
  }

  // 2 = timed, 1 = reps only, 0 = weight and reps
  function kindOfSets(sets) {
    if (sets.length && sets.every(function (s) { return s.durationSec != null && s.reps == null; })) return 2;
    return sets.some(function (s) { return s.weightKg != null; }) || !sets.length ? 0 : 1;
  }

  // labels (optional): filled with the display name for each saved exercise name, for the preview.
  function buildAiPayload(o, labels) {
    var parsed = o.parsed, exs = [], target = {};
    o.map.order.forEach(function (k) {
      var g = o.map.groups[k], m = g.map, tname, entry;
      if (m.type === 'cat') { var c = CAT.byId[m.catalogId]; tname = c.en; entry = { name: c.en, kind: c.kind, catalogId: c.id }; }
      else if (m.type === 'own') { var e = exerciseById(m.exerciseId); tname = e.name; entry = { name: e.name, kind: e.kind }; }
      else { tname = g.name; entry = { name: g.name, kind: kindOfSets(g.sets) }; }
      entry.aliases = g.spellings.filter(function (x) { return x !== tname; });
      exs.push(entry);
      g.spellings.forEach(function (x) { target[x] = tname; });
      if (labels) labels[tname] = m.type === 'new' ? g.name : mappingLabel(m);
    });
    return {
      format: 'gym-helper-import-1', exercises: exs, bodyWeights: parsed.bodyWeights,
      workouts: parsed.workouts.map(function (w) {
        // The same exercise twice in a row in one session (often a split by the chatbot) becomes one block.
        var list = [];
        w.exercises.forEach(function (e) {
          var name = target[e.name], prevEx = list[list.length - 1];
          if (prevEx && prevEx.name === name) {
            prevEx.sets = prevEx.sets.concat(e.sets);
            if (e.comment) prevEx.comment = prevEx.comment ? prevEx.comment + '\n' + e.comment : e.comment;
          } else list.push({ name: name, comment: e.comment, sets: e.sets.slice() });
        });
        var body = { date: w.date, comment: w.comment, exercises: list };
        return { clientId: 'ai-' + w.date + '-' + hash8(JSON.stringify(body)), date: w.date, comment: w.comment, exercises: body.exercises };
      })
    };
  }

  function renderAiImport(main) {
    var o = S.overlay;
    setTitle('ai_title');
    main.appendChild(h('div', { class: 'section' },
      h('button', { class: 'btn small ghost', type: 'button', onclick: function () { S.overlay = null; render(); } }, t('back')),
      h('h2', { style: 'margin-top:10px;font-size:1.25rem', text: t('ai_title') })));

    // step 1: prompt
    var promptText = aiPrompt();
    var pre = h('pre', { class: 'preview', tabindex: '0', text: promptText });
    var cbtn = h('button', { class: 'btn small primary', type: 'button' }, t('copy_prompt'));
    cbtn.addEventListener('click', function () { copyText(promptText, pre).then(function (ok) { toast(ok ? t('copied') : t('copy_failed'), !ok); }); });
    main.appendChild(h('div', { class: 'section stack' }, h('h3', { class: 'sub', text: t('ai_step1') }), h('p', { class: 'muted small', text: t('ai_step1_help') }), cbtn, pre));

    // step 2: answer
    var ta = h('textarea', { class: 'textarea', rows: '6', value: o.answer, placeholder: '{ "workouts": [ … ] }', spellcheck: 'false',
      oninput: function () { o.answer = ta.value; } });
    var check = h('button', { class: 'btn small', type: 'button' }, t('ai_check'));
    check.addEventListener('click', function () {
      var parsed = parseAiAnswer(ta.value);
      if (!parsed) { o.parsed = null; o.map = null; toast(t('ai_bad'), true); render(); return; }
      o.parsed = parsed; o.map = initialMapping(parsed); o.picking = null;
      render();
    });
    main.appendChild(h('div', { class: 'section stack' }, h('h3', { class: 'sub', text: t('ai_step2') }), ta, check));

    if (!o.parsed) return;
    var p = o.parsed;

    // step 3: preview
    var dates = p.workouts.map(function (w) { return w.date; }).sort();
    var nSets = 0; p.workouts.forEach(function (w) { w.exercises.forEach(function (e) { nSets += e.sets.length; }); });
    var prev = h('div', { class: 'section stack' }, h('h3', { class: 'sub', text: t('ai_step3') }),
      h('p', { class: 'notice', text: t('ai_summary', { n: p.workouts.length, s: nSets, from: dates[0], to: dates[dates.length - 1] }) + (p.skipped ? ' · ' + t('ai_skipped', { n: p.skipped }) : '') }));
    // exercise matching: one row per exercise, however many spellings point to it
    var rows = mappingRows(o);
    prev.appendChild(h('p', { class: 'small', style: 'font-weight:650;margin-top:8px', text: t('ai_mapping') }));
    prev.appendChild(h('p', { class: 'muted small', text: t('ai_mapping_help') }));
    var ml = h('div', { class: 'list' });
    rows.forEach(function (r) {
      var names = r.groups.map(function (g) { return g.name; });
      var same = names.length === 1 && r.map.type !== 'new' && nameKey(names[0]) === nameKey(mappingLabel(r.map));
      function setAll(m) { r.groups.forEach(function (g) { g.map = m; }); o.picking = null; render(); }
      var row = h('div', { class: 'item' },
        h('div', { class: 'spread' },
          h('span', { class: 'small' },
            same ? h('strong', { text: mappingLabel(r.map) }) : [h('span', { text: names.join(', ') }), ' → ', h('strong', { text: mappingLabel(r.map) })],
            r.guess ? h('span', { class: 'muted', text: ' (' + t('ai_guess') + ')' }) : null,
            h('span', { class: 'muted', text: ' · ' + t('ai_in_n', { n: r.count }) })),
          h('button', { class: 'btn small ghost', type: 'button', onclick: function () { o.picking = o.picking === r.key ? null : r.key; render(); } }, t('change'))));
      if (o.picking === r.key) {
        row.appendChild(exercisePicker(function (p) {
          if (p.custom) setAll({ type: 'new' });
          else if (p.exerciseId) setAll({ type: 'own', exerciseId: p.exerciseId });
          else setAll(normMapping({ type: 'cat', catalogId: p.catalogId }));
        }, { allowCustom: false }));
        row.appendChild(h('button', { class: 'linkbtn small', type: 'button', style: 'margin-top:6px', onclick: function () { setAll({ type: 'new' }); } },
          t(names.length > 1 ? 'ai_keep_each' : 'ai_keep')));
      }
      ml.appendChild(row);
    });
    prev.appendChild(ml);

    if (p.warnings.length) {
      var wl = h('ul', { class: 'small warn-list' });
      p.warnings.forEach(function (w) { wl.appendChild(h('li', { text: w })); });
      prev.appendChild(h('div', null, h('p', { class: 'small', style: 'font-weight:650;margin-top:8px', text: t('ai_warnings') }), wl));
    }

    // samples
    prev.appendChild(h('p', { class: 'small', style: 'font-weight:650;margin-top:8px', text: t('ai_sample') }));
    var labels = {};
    buildAiPayload(o, labels).workouts.slice(0, 3).forEach(function (w) {
      prev.appendChild(h('div', { class: 'item' }, h('div', { class: 'item-title', text: niceDate(w.date) }),
        w.exercises.map(function (e) { return h('div', { class: 'exline' }, h('span', { class: 'n', text: labels[e.name] || e.name }), ' ' + formatSets(e.sets, kindOfSets(e.sets), { notes: true })); })));
    });

    var imp = h('button', { class: 'btn primary block', type: 'button', disabled: o.busy }, t('ai_import_btn', { n: p.workouts.length }));
    imp.addEventListener('click', function () {
      o.busy = true; render();
      api('import', null, buildAiPayload(o)).then(function (r) {
        toast(t('ai_done', { w: r.workoutsAdded, k: r.workoutsSkipped }));
        S.overlay = null; S.history = null; S.stats = null; S.exp = null;
        return refreshStart().then(function () { go('history'); });
      }).catch(function (e) { o.busy = false; render(); fail(e); });
    });
    prev.appendChild(imp);
    main.appendChild(prev);
  }

  // ===================================================================== boot
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-tab]'), function (b) {
      b.addEventListener('click', function () {
        var tab = b.getAttribute('data-tab');
        if (tab === 'history') S.history = null;
        if (tab === 'stats') S.stats = null;
        if (tab === 'export') { S.exp = null; S.settings.account = null; S.settings.users = null; S.settings.deviceLink = null; S.settings.newInvite = null; S.settings.recovery = null; }
        go(tab);
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-lang]'), function (b) {
      b.addEventListener('click', function () { lang = b.getAttribute('data-lang'); store.set('gym.lang', lang); render(); });
    });
    window.addEventListener('online', function () { syncQueue(false); });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') syncQueue(false);
      else saveDraftNow(); // phone locked or app switched: do not wait for the debounce
    });
    window.addEventListener('pagehide', saveDraftNow);
    setInterval(function () { syncQueue(false); }, 60000);

    renderChrome();
    append($('#main'), h('p', { class: 'empty', text: t('loading') }));
    boot();
  }

  init();
})();
