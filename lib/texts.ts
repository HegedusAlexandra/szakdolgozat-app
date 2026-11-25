/* Szövegek egy helyen: F1 (magyar felület) miatt itt cserélhető. */
export const T = {
  appName: "szakdoga app",
  placeholder: "Type your question here",
  questionLabel: "Your question",
  send: "Send",
  newChat: "New chat",
  del: "delete",
  open: "open",
  pinned: "Pinned",
  you: "You",
  assistant: "Assistant",
  inProgress: "in progress",
  userTyping: "User typing",
  typingDetail: (text: string) =>
    `Writing the question (${text.length} characters):\n"${text}"\nPress Enter or the arrow to send.`,
  processDetail: (text: string) =>
    `Question sent to the server, waiting for the answer:\n"${text}"`,
  history: "Conversation history",
  chat: "Chat",
  steps: "Processing steps",
  noSteps: "The processing steps of each question will appear here.",
  question: (n: number) => `Question ${n}`,
  failedDetail: (reason: string) => `The request failed:
${reason}`,
  profile: "Profile",
  requestFailed: "Error: the request failed.",
  emptyChat: "Ask a question about your data to get started.",
  metaToggle: "Use semantic layer",
  metaToggleHint: "Off: the AI only gets the database schema, without business definitions.",
  footerNote: "Natural-language questions over your business database"
};
