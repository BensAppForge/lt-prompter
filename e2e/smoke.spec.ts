import { test, expect, Page } from '@playwright/test';

/**
 * Smoke suite: drives every exercise editor end-to-end and guards the
 * invariants that have broken before (leftover [PLACEHOLDER] tokens,
 * library save/restore, validation messages).
 */

async function selectMat(page: Page, control: string, option: string) {
  await page.click(`mat-select[formcontrolname="${control}"]`);
  await page.getByRole('option', { name: option, exact: true }).click();
  await expect(page.getByRole('listbox')).toBeHidden();
}

async function generatedPrompt(page: Page): Promise<string> {
  await page.getByRole('button', { name: 'Prompt generieren' }).click();
  await expect(page.locator('.prompt-container pre')).toBeVisible();
  return page.locator('.prompt-container pre').innerText();
}

/** No template placeholder like [CEFR] or [TARGET_LANGUAGE] may survive. */
function expectNoPlaceholders(prompt: string) {
  expect(prompt).not.toMatch(/\[[A-Z_]{3,}\]/);
}

test('vocabulary: generate (manual mode) without leftover placeholders', async ({ page }) => {
  await page.goto('/vocabulary');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'B1');
  const chipInput = page.locator('mat-chip-grid input').first();
  for (const word of ['house', 'garden', 'tree']) {
    await chipInput.fill(word);
    await chipInput.press('Enter');
  }
  await page.locator('mat-checkbox').nth(0).click();
  await page.locator('mat-checkbox').nth(1).click();
  const prompt = await generatedPrompt(page);
  expectNoPlaceholders(prompt);
  expect(prompt).toContain('house, garden, tree');
  await expect(page.locator('app-markdown-link')).toHaveCount(0);
});

test('vocabulary: pasted word list splits into chips', async ({ page }) => {
  await page.goto('/vocabulary');
  await page.locator('mat-chip-grid input').first().fill('zero');
  await page.evaluate(() => {
    const input = document.querySelector('mat-chip-grid input')!;
    const dt = new DataTransfer();
    dt.setData('text/plain', 'one, two; three\nfour');
    input.dispatchEvent(
      new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })
    );
  });
  await expect(page.locator('mat-chip-row')).toHaveCount(5);
  await expect(page.locator('mat-chip-row').first()).toContainText('zero');
});

test('vocabulary: keeps a pending word in manual mode only', async ({ page }) => {
  await page.goto('/vocabulary');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'B1');
  await page.locator('mat-checkbox').first().click();
  const input = page.locator('mat-chip-grid input');
  await input.fill('look after');
  const generate = page.getByRole('button', { name: 'Prompt generieren' });
  await expect(generate).toBeEnabled();
  await page.locator('mat-button-toggle[value="file"]').click();
  await expect(generate).toBeDisabled();
  await page.locator('.source-type-card').filter({ hasText: 'PDF' }).click();
  const file = await generatedPrompt(page);
  expect(file).toContain('PDF');
  expect(file).not.toContain('look after');
  await page.locator('mat-button-toggle[value="manual"]').click();
  await expect(input).toHaveValue('look after');
  await generate.click();
  const result = page.locator('.prompt-container pre');
  await expect(result).toContainText('look after');
  const manual = await result.innerText();
  expect(manual).not.toContain('PDF');
  await expect(input).toHaveValue('');
  expect(await generatedPrompt(page)).toBe(manual);
});

test('grammar: generate with exact instances count', async ({ page }) => {
  await page.goto('/grammar');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'B2');
  const phen = page.locator('input[aria-label="Grammatisches Phänomen eingeben"]');
  await phen.fill('past tense');
  await phen.press('Enter');
  await expect(page.locator('.phenomenon-item')).toHaveCount(1);
  await page.locator('.item-count-section mat-slide-toggle').click();
  const prompt = await generatedPrompt(page);
  expectNoPlaceholders(prompt);
  expect(prompt).toContain('Include exactly 3 instances of each grammatical phenomenon.');
});

test('grammar: reject a count that would omit verbs, include pending input and remove only its own cues', async ({ page }) => {
  await page.goto('/grammar');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'B1');
  const input = page.getByLabel('Grammatisches Phänomen eingeben');
  const note = page.getByLabel('Optionaler Hinweis zum grammatischen Phänomen');
  await input.fill('past simple');
  await page.getByRole('button', { name: 'Phänomen past simple hinzufügen' }).click();
  const verbs = page.getByLabel('Infinitive für past simple');
  await verbs.fill('get up, buy; read\nleave');
  await page.locator('.item-count-section mat-slide-toggle').click();
  const generate = page.getByRole('button', { name: 'Prompt generieren' });
  await expect(generate).toBeDisabled();
  await expect(page.getByRole('alert')).toContainText('4 Infinitive für 3 Beispiele');
  await verbs.fill('get up, buy');
  await expect(page.locator('.phenomenon-item')).toContainText('Liste wird der Reihe nach wiederholt');
  await note.fill('plural subjects');
  await expect(generate).toBeDisabled();
  await input.fill('present perfect');
  const prompt = await generatedPrompt(page);
  expect(prompt).toContain('Required infinitives for this phenomenon: get up, buy');
  expect(prompt).toContain('- present perfect (plural subjects)');
  expect(prompt).toContain('Include exactly 3 instances');
  expect(prompt).toContain('Repeat the list from the start');
  await expect(input).toHaveValue('');
  await page.getByLabel('Infinitive für present perfect').fill('forget, write, sing');
  await page.getByRole('button', { name: 'Phänomen past simple entfernen' }).click();
  await generate.click();
  const result = page.locator('.prompt-container pre');
  await expect(result).toContainText('forget, write, sing');
  const remaining = await result.innerText();
  expect(remaining).not.toContain('get up');
  expect(remaining).not.toContain('past simple');
});

test('comprehension: min-2 validation, counts in prompt', async ({ page }) => {
  await page.goto('/comprehension');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'A2');
  await page.locator('mat-checkbox').nth(0).click();
  await expect(page.locator('mat-error.exercise-type-error')).toBeVisible();
  await page.locator('mat-checkbox').nth(1).click();
  await expect(page.locator('mat-error.exercise-type-error')).toHaveCount(0);
  await selectMat(page, 'sourceType', 'Kopierter Text');
  await page.locator('.item-count-section mat-slide-toggle').click();
  const prompt = await generatedPrompt(page);
  expectNoPlaceholders(prompt);
  expect(prompt).toContain('Include exactly 4 statements.');
  expect(prompt).toContain('Include exactly 4 questions.');
});

test('clone: item-count override replaces same-length rule', async ({ page }) => {
  await page.goto('/clone');
  await selectMat(page, 'targetLanguage', 'Français');
  await selectMat(page, 'cefr', 'A2');
  await selectMat(page, 'sourceType', 'PDF');
  await page.locator('input[formcontrolname="itemCount"]').fill('8');
  const prompt = await generatedPrompt(page);
  expectNoPlaceholders(prompt);
  expect(prompt).toContain('exactement 8 éléments');
  expect(prompt).not.toContain('même longueur');
});

test('wordfield: generate without leftover placeholders', async ({ page }) => {
  await page.goto('/wordfield');
  await selectMat(page, 'targetLanguage', 'Italiano');
  await selectMat(page, 'cefr', 'B1');
  await selectMat(page, 'sourceType', 'PDF-Dokument');
  await selectMat(page, 'outputType', 'Tabelle');
  const prompt = await generatedPrompt(page);
  expectNoPlaceholders(prompt);
  expect(prompt).toContain('(documento PDF)');
  expect(prompt).toContain('Lemma | Frase di esempio | Definizione | Traduzione tedesca');
  expect(prompt).not.toContain('Markdown');
});

test('wordfield: topic instead of a source, mind-map markdown', async ({ page }) => {
  await page.goto('/wordfield');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'A2');
  await selectMat(page, 'outputType', 'Markdown für Mind-Mapping');
  await expect(page.locator('textarea[formcontrolname="topic"]')).toHaveCount(0);
  await selectMat(page, 'sourceType', 'Thema (ohne Quelle)');
  // The topic has to be described before a prompt can be generated
  await expect(page.getByRole('button', { name: 'Prompt generieren' })).toBeDisabled();
  await page.locator('textarea[formcontrolname="topic"]').fill('city life: transport, shops');
  const prompt = await generatedPrompt(page);
  expectNoPlaceholders(prompt);
  expect(prompt).toContain('Topic: city life: transport, shops');
  expect(prompt).toContain('one single code block');
  expect(prompt).toContain('frequent, concrete everyday words');
  expect(prompt).not.toContain('source');
  expect(prompt).not.toContain('four columns');
});

test('korrektur: only the strictness of the chosen level, feedback optional', async ({ page }) => {
  await page.goto('/korrektur');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'B1');
  await selectMat(page, 'sourceType', 'Kopierter Text');
  await page.locator('.feedback-section mat-checkbox').first().click();
  const prompt = await generatedPrompt(page);
  expectNoPlaceholders(prompt);
  expect(prompt).toContain('The author is at CEFR level B1: correct errors that affect comprehension as well as');
  expect(prompt).not.toContain('A1-A2');
  expect(prompt).not.toContain('Gemini');
  expect(prompt).toContain('Written feedback on structure and content');
  await expect(page.locator('.info-banner')).not.toContainText('Gemini');
});

test('korrektur: learner mode gives a reduced page', async ({ page }) => {
  await page.goto('/korrektur');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'A2');
  await selectMat(page, 'sourceType', 'Kopierter Text');
  await expect(page.locator('mat-select[formcontrolname="hintLanguage"]')).toHaveCount(0);
  await page.getByRole('radio', { name: 'Für Lernende' }).click();
  await expect(page.locator('.item-count-section .count-value')).toHaveText('5');
  await selectMat(page, 'hintLanguage', 'Deutsch');
  const prompt = await generatedPrompt(page);
  expectNoPlaceholders(prompt);
  expect(prompt).toContain('keep only the 5 most important points');
  expect(prompt).toContain('Each point has a "Show solution" button');
  expect(prompt).toContain('At level A2, give priority to');
  expect(prompt).toContain('in German');
  expect(prompt).not.toContain('Total error count');
});

test('library: save with Sammlung, reopen in editor, regenerate', async ({ page }) => {
  await page.goto('/vocabulary');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'B1');
  const chipInput = page.locator('mat-chip-grid input').first();
  await chipInput.fill('apple');
  await chipInput.press('Enter');
  await chipInput.fill('pear');
  await page.locator('mat-checkbox').nth(0).click();
  await generatedPrompt(page);
  await page.getByRole('button', { name: 'In Bibliothek speichern' }).click();
  await page.waitForSelector('mat-dialog-container');
  await page
    .locator('mat-dialog-container input[formcontrolname="collection"]')
    .fill('Smoke-Test');
  await page
    .locator('mat-dialog-container button', { hasText: /Speichern/ })
    .last()
    .click();
  await expect(page.getByRole('button', { name: 'In Bibliothek speichern' })).toContainText('Gespeichert');

  await page.goto('/library');
  await expect(page.locator('.prompt-card').first()).toContainText('Smoke-Test');
  await page
    .locator('.prompt-card button[aria-label="Prompt im Editor öffnen"]')
    .first()
    .click();
  await page.waitForURL('**/vocabulary');
  await expect(page.locator('mat-chip-row')).toHaveCount(2);
  const prompt = await generatedPrompt(page);
  expect(prompt).toContain('apple, pear');
});

test('settings: defaults prefill editors', async ({ page }) => {
  await page.goto('/settings');
  const language = page.getByRole('combobox', { name: 'Standard-Zielsprache' });
  const level = page.getByRole('combobox', { name: 'Standard-Niveau (CEFR)' });
  await expect(language).toContainText('Keine Vorgabe');
  await expect(level).toContainText('Keine Vorgabe');
  await language.click();
  await page.getByRole('option', { name: 'Español', exact: true }).click();
  await expect(page.getByRole('listbox')).toBeHidden();
  await level.click();
  await page.getByRole('option', { name: 'A2', exact: true }).click();
  await expect(page.getByRole('listbox')).toBeHidden();
  await page.goto('/grammar');
  await expect(
    page.locator('mat-select[formcontrolname="targetLanguage"]')
  ).toContainText('Español');
  await expect(
    page.locator('mat-select[formcontrolname="cefr"]')
  ).toContainText('A2');
});

test('output as file: prompt asks for the chosen file, saved prompt restores it', async ({ page }) => {
  await page.goto('/clone');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'B1');
  await selectMat(page, 'sourceType', 'PDF');
  expect(await generatedPrompt(page)).not.toContain('Output format:');

  await page.click('app-output-format-field mat-select');
  await page.getByRole('option', { name: 'Word- und PDF-Datei', exact: true }).click();
  await expect(page.getByRole('listbox')).toBeHidden();
  await page.getByRole('button', { name: 'Prompt generieren' }).click();
  const result = page.locator('.prompt-container pre');
  await expect(result).toContainText('Output format:');
  const prompt = await result.innerText();
  expectNoPlaceholders(prompt);
  expect(prompt).toContain('a Word document (.docx) and a PDF file');
  expect(prompt).toContain('bold with green font colour (#008000)');
  expect(prompt).toContain('If you cannot create files');

  await page.locator('.save-button').click();
  await page.waitForSelector('mat-dialog-container');
  await page
    .locator('mat-dialog-container button', { hasText: /Speichern/ })
    .last()
    .click();
  await expect(page.getByRole('button', { name: 'In Bibliothek speichern' })).toContainText('Gespeichert');
  await page.goto('/library');
  await page
    .locator('.prompt-card button[aria-label="Prompt im Editor öffnen"]')
    .first()
    .click();
  await page.waitForURL('**/clone');
  await expect(page.locator('app-output-format-field mat-select')).toContainText(
    'Word- und PDF-Datei'
  );
});

test('output as file: not offered for Korrektur or mind-map markdown', async ({ page }) => {
  await page.goto('/korrektur');
  await expect(page.locator('form')).toBeVisible();
  await expect(page.locator('app-output-format-field')).toHaveCount(0);

  await page.goto('/wordfield');
  await expect(page.locator('app-output-format-field')).toHaveCount(1);
  await selectMat(page, 'outputType', 'Markdown für Mind-Mapping');
  await expect(page.locator('app-output-format-field')).toHaveCount(0);
});

test('persona chat: modes replace each other and the fixed reply follows the target language', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/persona');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'A2');
  await page.locator('input[formcontrolname=persona]').fill('Grace Hopper');
  const modes = page.locator('[formcontrolname=languageMode]');
  const result = page.locator('.prompt-container pre');
  const generate = page.getByRole('button', { name: 'Prompt generieren' });
  await generate.click();
  await expect(result).toContainText('kindly ask them to continue in English');
  await modes.getByText('Antworten', { exact: true }).click();
  await generate.click();
  await expect(result).toContainText('without commenting on their choice of language');
  await expect(result).not.toContainText('kindly ask');
  await modes.getByText('Nur Standardsatz').click();
  await expect(page.locator('.fixed-reply')).toContainText("Sorry, I don't understand you.");
  await generate.click();
  await expect(result).toContainText("Sorry, I don't understand you.");
  await expect(result).not.toContainText('without commenting');
  await selectMat(page, 'targetLanguage', 'Español');
  await expect(page.locator('.fixed-reply')).toContainText('Lo siento, no te entiendo.');
  await generate.click();
  await expect(result).toContainText('Lo siento, no te entiendo.');
  await expect(result).not.toContainText("Sorry, I don't understand you.");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('persona chat: generate, save and reopen from the library', async ({ page }) => {
  await page.goto('/dashboard');
  await page.locator('.card-link', { hasText: 'Persona-Chat' }).click();
  await page.waitForURL('**/persona');

  await expect(page.getByRole('button', { name: 'Prompt generieren' })).toBeDisabled();
  await selectMat(page, 'targetLanguage', 'Italiano');
  await selectMat(page, 'cefr', 'A2');
  await page.locator('input[formcontrolname="persona"]').fill('Leonardo da Vinci');
  await page
    .locator('input[formcontrolname="personaDescription"]')
    .fill('pittore e inventore del Rinascimento');
  await page
    .locator('textarea[formcontrolname="researchGoal"]')
    .fill('Scoprire quali macchine ha disegnato Leonardo');
  await page.locator('input[formcontrolname="stopWord"]').fill('Ciao Leonardo');
  await page.getByText('Nur Standardsatz', { exact: true }).click();

  const prompt = await generatedPrompt(page);
  expectNoPlaceholders(prompt);
  expect(prompt).toContain(
    'vesti i panni di Leonardo da Vinci, pittore e inventore del Rinascimento.'
  );
  expect(prompt).toContain('livello A2 del QCER');
  expect(prompt).toContain('Il passato remoto è escluso');
  expect(prompt).toContain('al massimo 4 frasi');
  expect(prompt).toContain('«Scoprire quali macchine ha disegnato Leonardo»');
  expect(prompt).toContain('4. Regole da rispettare');
  expect(prompt).toContain('5. Per concludere');
  expect(prompt).toContain('possono scrivere «Ciao Leonardo»');
  expect(prompt).toContain('Mi dispiace, non ti capisco.');
  expect(prompt).not.toContain('FINE');
  expect(prompt).not.toContain('Formato di output');

  await page.locator('.save-button').click();
  await page.waitForSelector('mat-dialog-container');
  await page
    .locator('mat-dialog-container button', { hasText: /Speichern/ })
    .last()
    .click();
  await expect(page.getByRole('button', { name: 'In Bibliothek speichern' })).toContainText('Gespeichert');

  await page.goto('/library');
  const card = page.locator('.prompt-card', { hasText: 'Persona-Chat - Leonardo da Vinci' });
  await expect(card).toHaveCount(1);
  await card.locator('button[aria-label="Prompt im Editor öffnen"]').click();
  await page.waitForURL('**/persona');
  await expect(page.locator('input[formcontrolname="persona"]')).toHaveValue('Leonardo da Vinci');
  await expect(page.locator('mat-select[formcontrolname="cefr"]')).toContainText('A2');
  await expect(page.locator('.fixed-reply')).toContainText('Mi dispiace, non ti capisco.');
  expect(await generatedPrompt(page)).toBe(prompt);
});

test('library: discarded drafts keep the last saved revision in the viewer and clipboard', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => sessionStorage.setItem('testCopy', value) },
    });
  });
  await page.goto('/library');
  await page.locator('input[type=file]').setInputFiles({
    name: 'library.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify([{
      name: 'Test', category: 'grammar', targetLanguage: 'English', cefr: 'B1', content: 'Original',
    }])),
  });
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Importieren' }).click();
  await page.getByRole('button', { name: 'Prompt anzeigen', exact: true }).click();
  const edit = page.getByRole('button', { name: 'Bearbeitungsmodus aktivieren' });
  const done = page.getByRole('button', { name: 'Bearbeitungsmodus deaktivieren' });
  const draft = page.locator('.prompt-editor');
  const viewer = page.locator('.prompt-container pre');
  await edit.click();
  await draft.fill('Revision A');
  await done.click();
  await dialog.getByRole('button', { name: 'Speichern' }).click();
  await expect(viewer).toHaveText('Revision A');
  await edit.click();
  await draft.fill('Revision B');
  await done.click();
  await dialog.getByRole('button', { name: 'Verwerfen' }).click();
  await expect(viewer).toHaveText('Revision A');
  await page.getByRole('button', { name: 'In die Zwischenablage kopieren' }).click();
  expect(await page.evaluate(() => sessionStorage.getItem('testCopy'))).toBe('Revision A');

  await edit.click();
  await expect(draft).toHaveValue('Revision A');
  await draft.fill('Revision C');
  await page.locator('.prompt-container button[aria-label="Schließen"]').click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(draft).toHaveValue('Revision C');
  await page.getByRole('button', { name: 'Zurück zum Dashboard' }).click();
  await dialog.getByRole('button', { name: 'Verwerfen' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.goto('/library');
  await page.getByRole('button', { name: 'Prompt anzeigen', exact: true }).click();
  await expect(viewer).toHaveText('Revision A');
});

test('vocabulary: choose PDF first, generate without entering words, edit, regenerate', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/vocabulary');
  await page.getByText('Aus Datei', { exact: true }).click();
  await page.locator('.source-type-card').filter({ hasText: 'PDF' }).click();
  const generate = page.getByRole('button', { name: 'Prompt generieren' });
  await expect(generate).toBeDisabled();
  await selectMat(page, 'targetLanguage', 'Italiano');
  await selectMat(page, 'cefr', 'A2');
  await page.locator('mat-checkbox').first().click();
  await expect(generate).toBeEnabled();
  const prompt = await generatedPrompt(page);
  expect(prompt).toContain('documento PDF');
  await page.locator('.edit-button').click();
  await page.locator('.prompt-editor').fill('Edited');
  await page.locator('.edit-button').click();
  await expect(page.locator('.prompt-container pre')).toHaveText('Edited');
  await generate.click();
  await expect(page.locator('.prompt-container pre')).toHaveText(prompt);
  await page.getByText('Manuelle Eingabe', { exact: true }).click();
  await expect(generate).toBeDisabled();
});

test('narrow screens: all editors fit and toolbar links stay reachable in dark mode', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/dashboard');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('body')).toHaveClass(/dark-theme/);
  const links = await page.locator('.card-link').evaluateAll(cards =>
    cards.map(card => card.getAttribute('href')!)
  );
  expect(links).toHaveLength(10);
  expect(links.at(-1)).toBe('/library');
  for (const route of links) {
    await page.goto(route);
    await expect(page.locator('.page-container')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Zum hellen Design wechseln' })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(320);
  }
  await page.getByRole('link', { name: 'Einstellungen' }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await page.getByRole('link', { name: 'Hilfe' }).click();
  await expect(page).toHaveURL(/\/help$/);
  await page.getByRole('link', { name: 'LT Prompter – Startseite' }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test('clone: disallow fractional item counts', async ({ page }) => {
  await page.goto('/clone');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'B1');
  await selectMat(page, 'sourceType', 'PDF');
  const count = page.locator('input[formcontrolname="itemCount"]');
  await count.fill('2.5');
  const generate = page.getByRole('button', { name: 'Prompt generieren' });
  await expect(generate).toBeDisabled();
  await count.fill('2');
  await expect(generate).toBeEnabled();
});

test('library: export, delete and restore a backup without duplicating entries', async ({ page }) => {
  await page.goto('/library');
  const input = page.locator('input[type=file]');
  const dialog = page.getByRole('dialog');
  const cards = page.locator('.prompt-card');
  await input.setInputFiles({
    name: 'seed.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify([{
      name: 'Lezione', category: 'grammar', targetLanguage: 'italiano', cefr: 'B1',
      content: 'Congiuntivo', collection: 'Unità 1',
    }])),
  });
  await dialog.getByRole('button', { name: 'Importieren' }).click();
  await expect(cards).toHaveCount(1);

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportieren' }).click();
  const backup = await (await download).path();
  await page.getByRole('button', { name: 'Prompt löschen' }).click();
  await dialog.getByRole('button', { name: 'Löschen', exact: true }).click();
  await expect(page.getByText('Ihre Bibliothek ist noch leer')).toBeVisible();

  await input.setInputFiles(backup);
  await dialog.getByRole('button', { name: 'Importieren' }).click();
  await expect(cards).toContainText('Unità 1');
  await input.setInputFiles(backup);
  await expect(page.getByText(/Alle Prompts aus der Datei sind bereits/).first()).toBeVisible();
  await expect(cards).toHaveCount(1);
  await page.getByRole('button', { name: 'Prompt anzeigen', exact: true }).click();
  await expect(page.locator('.prompt-container pre')).toHaveText('Congiuntivo');
});

test('grammar: preserve the learning goal, solution rule and file format when reopening', async ({ page }) => {
  await page.goto('/grammar');
  await selectMat(page, 'targetLanguage', 'Italiano');
  await selectMat(page, 'cefr', 'A2');
  const input = page.getByLabel('Grammatisches Phänomen eingeben');
  await input.fill('passato prossimo e imperfetto');
  await page.getByLabel('Optionaler Hinweis zum grammatischen Phänomen').fill('solo terza persona');
  await input.press('Enter');
  const verbs = page.getByLabel('Infinitive für passato prossimo e imperfetto');
  await verbs.fill('andare, alzarsi\nfare una passeggiata');
  await page.locator('textarea[formcontrolname=situationalContext]').fill('Una gita a Roma');
  const dialogue = page.getByRole('switch', { name: 'Übung in Dialogform erstellen' });
  await dialogue.click();
  await expect(dialogue).toBeChecked();
  await selectMat(page, 'goal', 'Formen im Kontext wählen');
  await page.locator('app-output-format-field mat-select').click();
  await page.getByRole('option', { name: 'Word- und PDF-Datei', exact: true }).click();
  const original = await generatedPrompt(page);
  expect(original).toContain('Gli studenti scelgono la forma adatta');
  expect(original).toContain('passato prossimo e imperfetto (solo terza persona)');
  expect(original).toContain('Infiniti obbligatori per questo fenomeno: andare, alzarsi, fare una passeggiata');
  expect(original).toContain('Subito dopo ogni spazio corrispondente inserisci tra parentesi tonde');
  expect(original).toContain('interlinea doppia (2,0)');
  expect(original).toContain('due trattini bassi (_) per ogni carattere');
  expect(original).toContain('Una gita a Roma');
  expect(original).toContain("Presenta l'esercizio sotto forma di dialogo.");
  expect(original).not.toContain('3 o 4 esempi');
  expect(original).toContain('Fornisci le soluzioni riempiendo gli spazi con le forme corrette in grassetto.');
  expect(original).toContain('in grassetto e in verde (colore del carattere #008000)');
  expect(original).toContain('un documento Word (.docx) e un file PDF');
  const save = page.getByRole('button', { name: 'In Bibliothek speichern' });
  await save.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Speichern', exact: true }).click();
  await expect(save).toContainText('Gespeichert');
  await page.goto('/library');
  await page.getByRole('button', { name: 'Prompt im Editor öffnen' }).click();
  await expect(page.locator('mat-select[formcontrolname="goal"]')).toContainText('Formen im Kontext wählen');
  await expect(verbs).toHaveValue('andare, alzarsi\nfare una passeggiata');
  await expect(dialogue).toBeChecked();
  expect(await generatedPrompt(page)).toBe(original);
});

test('reading: older saved prompts keep their text and get a default goal on regeneration', async ({ page }) => {
  const form = {
    targetLanguage: 'English', cefr: 'B1', sourceType: 'pdf',
    exercises: ['true-false', 'multiple-choice'],
  };
  await page.goto('/library');
  await page.locator('input[type=file]').setInputFiles({
    name: 'before-goals.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify([{
      name: 'Reading', category: 'comprehension', targetLanguage: form.targetLanguage,
      cefr: form.cefr, content: 'Original prompt with manual edits',
      editorConfig: { route: '/comprehension', state: { form, outputFormat: 'pdf' } },
    }])),
  });
  await page.getByRole('dialog').getByRole('button', { name: 'Importieren' }).click();
  await page.getByRole('button', { name: 'Prompt anzeigen', exact: true }).click();
  const viewer = page.locator('.prompt-container pre');
  await expect(viewer).toHaveText('Original prompt with manual edits');
  await page.getByRole('button', { name: 'Prompt im Editor öffnen' }).click();
  await expect(page.locator('mat-select[formcontrolname="goal"]')).toContainText('Verschiedene Leseziele');
  const mixed = await generatedPrompt(page);
  expect(mixed).toContain('Learners connect the main ideas');
  await selectMat(page, 'goal', 'Selektives Lesen');
  await page.getByRole('button', { name: 'Prompt generieren' }).click();
  await expect(viewer).toContainText('Learners locate specific information');
  const selected = await viewer.innerText();
  expect(selected).toContain('Paraphrase correct options');
  expect(selected).toContain('Include an answer key at the end.');
  expect(selected).toContain('downloadable PDF file');
  const instructions = 'Exercise type formatting instructions:';
  expect(selected.slice(selected.indexOf(instructions))).toBe(mixed.slice(mixed.indexOf(instructions)));
  await page.goto('/library');
  await page.getByRole('button', { name: 'Prompt anzeigen', exact: true }).click();
  await expect(viewer).toHaveText('Original prompt with manual edits');
});

async function reopenMarkdownPrompt(page: Page, category: string, route: 'mindmap' | 'puzzle') {
  const [name, url] = route === 'mindmap'
    ? ['BAF Maps', 'https://baf-maps.netlify.app/']
    : ['Puzzle Maker', 'https://puzzmaker.netlify.app/#/make'];
  const link = page.getByRole('link', { name: new RegExp(name + ' öffnen') });
  const prompt = await page.locator('.prompt-container pre').innerText();
  expect(prompt).not.toMatch(/BAF Maps|Puzzle Maker|netlify\.app/);
  await expect(link).toHaveAttribute('href', url);
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link.locator('img')).toHaveJSProperty('complete', true);
  expect(await link.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => sessionStorage.setItem('testCopy', value) },
    });
  });
  await page.getByRole('button', { name: 'Prompt in die Zwischenablage kopieren' }).click();
  expect(await page.evaluate(() => sessionStorage.getItem('testCopy'))).toBe(prompt);

  const save = page.getByRole('button', { name: 'In Bibliothek speichern' });
  await save.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'Speichern', exact: true }).click();
  await expect(save).toContainText('Gespeichert');
  await page.goto('/library');
  await selectMat(page, 'category', category);
  await expect(page.locator('.prompt-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Prompt anzeigen', exact: true }).click();
  await expect(page.locator('.prompt-container pre')).toHaveText(prompt);
  await expect(link).toHaveAttribute('href', url);
  await page.getByRole('button', { name: 'Prompt im Editor öffnen' }).click();
  await page.waitForURL('**/' + route);
}

test('mindmap: a German subject map keeps branch order, count and focus without a CEFR level', async ({ page }) => {
  await page.goto('/dashboard');
  await page.locator('.card-link[href="/mindmap"]').click();
  await expect(page.locator('mat-card-subtitle a')).toHaveAttribute('href', 'https://baf-maps.netlify.app/');
  await page.getByText('Sachthema', { exact: true }).click();
  await selectMat(page, 'targetLanguage', 'Deutsch');
  const generate = page.getByRole('button', { name: 'Prompt generieren' });
  const topic = page.locator('[formcontrolname=topic]');
  await topic.fill('    ');
  await expect(generate).toBeDisabled();
  await topic.fill('Gewaltenteilung');
  const count = page.locator('[formcontrolname=count]');
  await count.fill('2');
  const branches = page.locator('[formcontrolname=branches]');
  await branches.fill('Legislative\nExekutive\nJudikative');
  await expect(generate).toBeDisabled();
  await expect(page.getByRole('alert')).toContainText('mindestens ein Eintrag');
  await count.fill('9');
  await page.locator('[formcontrolname=focus]').fill('9. Klasse');
  const prompt = await generatedPrompt(page);
  expect(prompt).not.toContain('BAF Maps');
  expect(prompt).toContain('mindmap.md');
  expect(prompt.match(/^# .+$/gm)).toEqual(['# Gewaltenteilung']);
  expect(prompt).toContain('Genau 9 Einträge');
  expect(prompt).toContain('## Legislative\n## Exekutive\n## Judikative');
  expect(prompt).toContain('9. Klasse');
  expect(prompt).not.toContain('Niveau');
  await topic.fill('Andere Eingabe');
  await reopenMarkdownPrompt(page, 'Mindmap', 'mindmap');
  await expect(topic).toHaveValue('Gewaltenteilung');
  await expect(branches).toHaveValue('Legislative\nExekutive\nJudikative');
  expect(await generatedPrompt(page)).toBe(prompt);
});

test('mindmap: attached sources and translations follow only visible choices', async ({ page }) => {
  await page.goto('/mindmap');
  await selectMat(page, 'targetLanguage', 'English');
  await selectMat(page, 'cefr', 'A2+');
  await page.locator('[formcontrolname=topic]').fill('OTHER_TOPIC');
  await selectMat(page, 'sourceType', 'PDF im KI-Tool');
  await page.getByRole('switch').click();
  const original = await generatedPrompt(page);
  expect(original).toContain('German translation');
  expect(original).toContain('attached PDF');
  expect(original).toContain('A2+');
  expect(original).not.toContain('OTHER_TOPIC');
  await page.getByText('Sachthema', { exact: true }).click();
  await expect(page.getByRole('switch')).toHaveCount(0);
  await page.getByRole('button', { name: 'Prompt generieren' }).click();
  const result = page.locator('.prompt-container pre');
  await expect(result).toContainText('facts from opinions');
  await expect(result).not.toContainText('German translation');
  await expect(page.locator('app-output-format-field, input[type=file]')).toHaveCount(0);
});

test('puzzle: use the exact list, switch clue formats and restore the word search', async ({ page }) => {
  await page.goto('/dashboard');
  await page.locator('.card-link[href="/puzzle"]').click();
  await expect(page.locator('mat-card-subtitle a')).toHaveAttribute('href', 'https://puzzmaker.netlify.app/');
  await selectMat(page, 'targetLanguage', 'Italiano');
  await selectMat(page, 'cefr', 'A2');
  await page.locator('[formcontrolname=count]').fill('17');
  await selectMat(page, 'sourceType', 'Eigene Liste');
  const list = page.locator('[formcontrolname=list]');
  const generate = page.getByRole('button', { name: 'Prompt generieren' });
  await list.fill('check-in, check in');
  await expect(generate).toBeDisabled();
  await expect(page.getByRole('alert')).toContainText('dasselbe Lösungswort');
  await list.fill('treno, caffè\nvaligia');
  await selectMat(page, 'clues', 'Deutsche Übersetzungen');
  const crossword = await generatedPrompt(page);
  expect(crossword).not.toContain('Puzzle Maker');
  expect(crossword).toContain('puzzle.md');
  expect(crossword).toContain('cruciverba');
  expect(crossword).toContain('Soluzione,Indizio');
  expect(crossword).toContain('traduzione precisa in tedesco');
  expect(crossword).toContain('- treno\n- caffè\n- valigia');
  expect(crossword).not.toContain('17');
  await page.getByText('Wortsuchrätsel', { exact: true }).click();
  await generate.click();
  const result = page.locator('.prompt-container pre');
  await expect(result).toContainText('Una sola parola da cercare');
  await expect(result).not.toContainText('Soluzione,Indizio');
  const search = await result.innerText();
  await reopenMarkdownPrompt(page, 'Worträtsel', 'puzzle');
  await expect(list).toHaveValue('treno, caffè\nvaligia');
  expect(await generatedPrompt(page)).toBe(search);
  await page.getByText('Kreuzworträtsel', { exact: true }).click();
  await expect(page.locator('[formcontrolname=clues]')).toContainText('Umschreibungen');
  await selectMat(page, 'clues', 'Deutsche Übersetzungen');
  await selectMat(page, 'targetLanguage', 'Deutsch');
  await expect(page.locator('[formcontrolname=clues]')).toContainText('Umschreibungen');
});
