import { seedContacts, seedGoals, seedSequences } from "./data.js";
import {
  buildTaskBoard,
  formatSlot,
  generateSuggestions,
  summarizeMockIntegrations
} from "./scheduler.js";
import type { BookingSuggestion, MeetingGoal } from "./types.js";

const goalSelect = document.querySelector<HTMLSelectElement>("#goal-select");
const generateButton = document.querySelector<HTMLButtonElement>("#generate-plan");
const summaryElement = document.querySelector<HTMLElement>("#summary");
const suggestionElement = document.querySelector<HTMLElement>("#suggestions");
const boardElement = document.querySelector<HTMLElement>("#task-board");
const integrationElement = document.querySelector<HTMLElement>("#integration-summary");
const goalDescriptionElement = document.querySelector<HTMLElement>("#goal-description");

function requireElement<T extends Element>(element: T | null, selector: string): T {
  if (!element) {
    throw new Error(`Missing required element: ${selector}`);
  }
  return element;
}

const ui = {
  goalSelect: requireElement(goalSelect, "#goal-select"),
  generateButton: requireElement(generateButton, "#generate-plan"),
  summaryElement: requireElement(summaryElement, "#summary"),
  suggestionElement: requireElement(suggestionElement, "#suggestions"),
  boardElement: requireElement(boardElement, "#task-board"),
  integrationElement: requireElement(integrationElement, "#integration-summary"),
  goalDescriptionElement: requireElement(goalDescriptionElement, "#goal-description")
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"]/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;"
    };
    return entities[character] ?? character;
  });
}

function firstGoal(): MeetingGoal {
  const goal = seedGoals[0];
  if (!goal) {
    throw new Error("At least one meeting goal is required.");
  }
  return goal;
}

function selectedGoal(): MeetingGoal {
  return seedGoals.find((goal) => goal.id === ui.goalSelect.value) ?? firstGoal();
}

function statusLabel(suggestion: BookingSuggestion): string {
  if (suggestion.taskStatus === "ready-for-review") {
    return "Ready for human review";
  }
  if (suggestion.taskStatus === "sequence-candidate") {
    return "Sequence candidate";
  }
  return "Manual availability needed";
}

function confidenceClass(score: number): string {
  if (score >= 92) {
    return "high";
  }
  if (score >= 72) {
    return "medium";
  }
  return "low";
}

function renderGoalOptions(): void {
  ui.goalSelect.innerHTML = seedGoals
    .map((goal) => `<option value="${escapeHtml(goal.id)}">${escapeHtml(goal.label)}</option>`)
    .join("");
}

function renderSummary(goal: MeetingGoal, suggestions: BookingSuggestion[]): void {
  const mockSummary = summarizeMockIntegrations(suggestions);
  const readyCount = suggestions.filter((suggestion) => suggestion.taskStatus === "ready-for-review").length;
  const heldCount = suggestions.filter((suggestion) => suggestion.calendarHold !== null).length;

  ui.goalDescriptionElement.textContent = goal.description;
  ui.summaryElement.innerHTML = `
    <article>
      <span>${seedContacts.length}</span>
      <p>Synthetic contacts</p>
    </article>
    <article>
      <span>${readyCount}</span>
      <p>Ready reviews</p>
    </article>
    <article>
      <span>${heldCount}</span>
      <p>Mock calendar holds</p>
    </article>
    <article>
      <span>${mockSummary.realSends}</span>
      <p>Real sends</p>
    </article>
  `;
}

function renderSuggestions(suggestions: BookingSuggestion[]): void {
  ui.suggestionElement.innerHTML = suggestions
    .map((suggestion) => {
      const slotText = suggestion.slot
        ? formatSlot(suggestion.slot, suggestion.contact.timezone)
        : "No overlapping slot found";
      const calendarText = suggestion.calendarHold
        ? `${suggestion.calendarHold.provider} hold from ${escapeHtml(suggestion.calendarHold.start)} to ${escapeHtml(suggestion.calendarHold.end)}`
        : "Calendar hold blocked until a human updates availability.";
      const riskFlags = suggestion.riskFlags.length > 0 ? suggestion.riskFlags.join(", ") : "none";

      return `
        <article class="suggestion-card ${confidenceClass(suggestion.score)}">
          <div class="card-topline">
            <p class="eyebrow">${escapeHtml(statusLabel(suggestion))}</p>
            <strong>${suggestion.score}</strong>
          </div>
          <h3>${escapeHtml(suggestion.contact.name)}</h3>
          <p class="role">${escapeHtml(suggestion.contact.role)} at ${escapeHtml(suggestion.contact.company)}</p>
          <div class="slot-pill">${escapeHtml(slotText)}</div>
          <ul>
            ${suggestion.reasons.map((reason) => `<li>${escapeHtml(reason)}</li>`).join("")}
          </ul>
          <details>
            <summary>Mock email draft</summary>
            <p><strong>To:</strong> ${escapeHtml(suggestion.emailPreview.to)}</p>
            <p><strong>Subject:</strong> ${escapeHtml(suggestion.emailPreview.subject)}</p>
            <pre>${escapeHtml(suggestion.emailPreview.body)}</pre>
          </details>
          <details>
            <summary>Mock integration payload</summary>
            <p>${escapeHtml(calendarText)}</p>
            <p><strong>Sequence:</strong> ${escapeHtml(suggestion.sequence.label)}</p>
            <p><strong>Risk flags:</strong> ${escapeHtml(riskFlags)}</p>
          </details>
        </article>
      `;
    })
    .join("");
}

function renderTaskBoard(suggestions: BookingSuggestion[]): void {
  const columns = buildTaskBoard(suggestions);
  ui.boardElement.innerHTML = columns
    .map(
      (column) => `
        <section class="board-column">
          <h3>${escapeHtml(column.title)}</h3>
          ${
            column.cards.length > 0
              ? column.cards
                  .map(
                    (card) => `
                      <article class="task-card">
                        <strong>${escapeHtml(card.title)}</strong>
                        <p>${escapeHtml(card.detail)}</p>
                        <span>${escapeHtml(card.badge)}</span>
                      </article>
                    `
                  )
                  .join("")
              : '<p class="empty-state">No contacts in this lane.</p>'
          }
        </section>
      `
    )
    .join("");
}

function renderIntegrationSummary(suggestions: BookingSuggestion[]): void {
  const summary = summarizeMockIntegrations(suggestions);
  ui.integrationElement.innerHTML = `
    <strong>Mock integration mode</strong>
    <p>${summary.draftEmails} draft previews, ${summary.calendarHolds} calendar holds, and ${summary.realSends} real sends.</p>
    <p>All addresses use <code>example.test</code>; no inbox or calendar provider is connected.</p>
  `;
}

function render(): void {
  const goal = selectedGoal();
  const suggestions = generateSuggestions(seedContacts, seedSequences, goal);

  renderSummary(goal, suggestions);
  renderSuggestions(suggestions);
  renderTaskBoard(suggestions);
  renderIntegrationSummary(suggestions);
}

renderGoalOptions();
ui.generateButton.addEventListener("click", render);
ui.goalSelect.addEventListener("change", render);
render();
