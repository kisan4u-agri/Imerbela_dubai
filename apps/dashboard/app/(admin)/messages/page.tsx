import { prisma } from "@imerbela/db";
import { ConfirmButton } from "@/components/ConfirmButton";
import { dateTime } from "@/lib/date";
import { messageAction } from "@/lib/actions/messages";

export const metadata = { title: "Messages" };

export default async function MessagesPage() {
  const messages = await prisma.contactMessage.findMany({
    orderBy: [{ isRead: "asc" }, { createdAt: "desc" }],
    take: 200,
  });
  return (
    <>
      <h1>Messages</h1>
      {messages.length === 0 && <p className="muted">No messages yet. Messages from the Contact page show up here.</p>}
      {messages.map((m) => (
        <section key={m.id} className={`panel message ${m.isRead ? "is-read" : ""}`}>
          <div className="panel__head">
            <h2>
              {!m.isRead && <span className="pill pill--blue">New</span>} {m.name}{" "}
              <span className="muted small">{dateTime(m.createdAt)}</span>
            </h2>
            <form action={messageAction} className="row">
              <input type="hidden" name="id" value={m.id} />
              <button className="link" name="op" value={m.isRead ? "unread" : "read"}>{m.isRead ? "Mark unread" : "Mark read"}</button>
              <ConfirmButton message="Delete this message?" className="link red" name="op" value="delete">Delete</ConfirmButton>
            </form>
          </div>
          <p className="small">
            {m.email && <a href={`mailto:${m.email}`}>{m.email}</a>}
            {m.phone && <> · <a href={`tel:${m.phone}`}>{m.phone}</a></>}
          </p>
          {m.message && <p className="message__body">{m.message}</p>}
        </section>
      ))}
    </>
  );
}
