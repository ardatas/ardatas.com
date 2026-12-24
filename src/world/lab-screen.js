import "./lab-screen.css";

const notes = [
  [
    "Datasets",
    "225 datasets",
    "I checked the data types, values and attributes of 225 reconstructed HDF5 datasets from construction robotics experiments.",
  ],
  [
    "Sources",
    "Original files",
    "My Python pipeline links each experiment to its sensor readings, video and audio. Researchers can trace an answer back to the original files.",
  ],
  [
    "Search",
    "Project search",
    "I used FastAPI, SPARQL and a model served by Ollama to query the records. I tested that two projects with the same name stayed separate.",
  ],
];

export function labScreen(body, node, read) {
  const screen = node(body, "div", "", "lab-screen");
  const choices = node(screen, "div", "", "lab-choices");
  choices.setAttribute("role", "group");
  choices.setAttribute("aria-label", "Experiment records");
  const note = node(screen, "div", "", "lab-note");
  const text = node(note, "div");
  text.setAttribute("aria-live", "polite");
  text.setAttribute("aria-atomic", "true");
  const title = node(text, "h3");
  const description = node(text, "p");
  const writeup = node(note, "button", "Read the write-up");
  writeup.setAttribute("aria-label", writeup.textContent);
  writeup.onclick = () => read("tum-ais");

  function choose([label, heading, detail]) {
    for (const button of choices.children) button.setAttribute("aria-pressed", button.textContent === label);
    note.dataset.view = label;
    title.textContent = heading;
    description.textContent = detail;
  }
  for (const entry of notes) node(choices, "button", entry[0]).onclick = () => choose(entry);
  choose(notes[0]);
}
