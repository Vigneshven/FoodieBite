export function generateConversationTitle(message: string) {
  const title = message.trim();

  if (title.length > 30) {
    return `${title.slice(0, 10)}...`;
  }

  return title;
}
