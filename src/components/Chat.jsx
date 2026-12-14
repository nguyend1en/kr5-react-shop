import { useEffect, useRef, useState } from 'react';
import SvgIcon from './SvgIcon.jsx';
import { readStorage, writeStorage } from '../utils/storage.js';

const STORAGE_KEY = 'pinout-spa-chat';

// Чат с магазином из КР №4: сообщения сохраняются в localStorage,
// Enter — отправить, Shift+Enter — новая строка, Esc — свернуть.
// Открыть чат можно и из любого места: window.dispatchEvent(new Event('chat:open')).
export default function Chat() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [messages, setMessages] = useState(() => readStorage(STORAGE_KEY, []));
  const [noteShown, setNoteShown] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('chat:open', onOpen);
    return () => window.removeEventListener('chat:open', onOpen);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    listRef.current.scrollTop = listRef.current.scrollHeight;
    inputRef.current.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, messages.length]);

  function send(event) {
    event.preventDefault();
    const value = text.trim();
    if (!value) return;
    const time = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    const next = [...messages, { text: value, time }].slice(-20);
    setMessages(next);
    writeStorage(STORAGE_KEY, next);
    setText('');
    setNoteShown(true);
  }

  return (
    <div className="chat">
      <section className="chat__panel" id="chat-panel" aria-labelledby="chat-title" hidden={!open}>
        <div className="chat__header">
          <div>
            <h2 className="chat__title" id="chat-title">Чат с магазином</h2>
            <p className="chat__status"><span className="chat__dot" aria-hidden="true" />Техподдержка на связи 10:00–20:00</p>
          </div>
          <button className="chat__close" type="button" aria-label="Свернуть чат" onClick={() => { setOpen(false); toggleRef.current.focus(); }}>×</button>
        </div>
        <ol className="chat__messages" aria-live="polite" ref={listRef}>
          <li className="chat__message chat__message--shop">
            <p className="chat__author">Техподдержка PINOUT</p>
            <p className="chat__text">Здравствуйте! Расскажите о проекте или спросите про распиновку, драйвер, доставку — специалист техподдержки ответит здесь.</p>
          </li>
          {messages.map((message, index) => (
            <li className="chat__message chat__message--user" key={`${message.time}-${index}`}>
              <p className="chat__text">{message.text}</p>
              <time className="chat__time">{message.time}</time>
            </li>
          ))}
          {noteShown && <li className="chat__note">Сообщение передано менеджеру. Ответ придёт в этот чат в рабочее время.</li>}
        </ol>
        <form className="chat__form" onSubmit={send}>
          <label className="visually-hidden" htmlFor="chat-input">Сообщение</label>
          <textarea
            className="chat__input"
            id="chat-input"
            rows="2"
            placeholder="Напишите сообщение…"
            value={text}
            ref={inputRef}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) send(event);
            }}
          />
          <button className="chat__send" type="submit" aria-label="Отправить сообщение"><SvgIcon id="icon-send" size={20} strokeWidth={2} /></button>
        </form>
      </section>
      <button className="chat__toggle" type="button" aria-expanded={open} aria-controls="chat-panel" ref={toggleRef} onClick={() => setOpen((value) => !value)}>
        <SvgIcon id="icon-chat" size={22} strokeWidth={2} className="chat__icon" />
        <span className="chat__toggle-text">Чат</span>
      </button>
    </div>
  );
}
