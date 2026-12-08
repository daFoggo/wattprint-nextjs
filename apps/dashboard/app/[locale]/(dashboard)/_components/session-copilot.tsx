import { CopilotUser } from "@/features/copilot/components/copilot-provider"
import { getSession } from "@/lib/dal"

/** Tells Wappi's store whose chats it holds, so another account signing in on this browser never sees them. */
export async function SessionCopilot() {
  const session = await getSession()
  return session ? <CopilotUser userId={session.userId} /> : null
}
