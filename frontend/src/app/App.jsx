import "./App.css"
import { Editor } from "@monaco-editor/react"
import { MonacoBinding } from "y-monaco"
import { useRef, useMemo, useState, useEffect } from "react"
import * as Y from "yjs"
import { SocketIOProvider } from "y-socket.io"

function App() {
  const editorRef = useRef(null)
  const providerRef = useRef(null)
  const bindingRef = useRef(null)

  // 1. Logic to handle "Login at refresh": 
  // We remove the auto-load from URL if you want them to log in every time.
  const [username, setUsername] = useState("")
  const [users, setUsers] = useState([])

  const ydoc = useMemo(() => new Y.Doc(), [])
  const yText = useMemo(() => ydoc.getText("monaco"), [ydoc])

  const createBinding = (editor, provider) => {
    if (bindingRef.current) bindingRef.current.destroy()
    bindingRef.current = new MonacoBinding(
      yText,
      editor.getModel(),
      new Set([editor]),
      provider.awareness
    )
  }

  const handleMount = (editor) => {
    editorRef.current = editor
    if (providerRef.current) createBinding(editor, providerRef.current)
  }

  const handleJoin = (e) => {
    e.preventDefault()
    const name = e.target.username.value
    if (name) setUsername(name)
  }

  useEffect(() => {
    if (username) {
      // Use your actual server URL
      const provider = new SocketIOProvider("/", "monaco", ydoc, {
        autoConnect: true,
      })
      providerRef.current = provider

      // Set local state
      provider.awareness.setLocalStateField("user", { username })

      // 2. Robust User List Update
      const handleAwarenessChange = () => {
        const states = Array.from(provider.awareness.getStates().values())
        // Filter out nulls or states missing the user object
        const connectedUsers = states
          .map(state => state.user)
          .filter(user => user && user.username)
        
        setUsers(connectedUsers)
      }

      provider.awareness.on("change", handleAwarenessChange)

      if (editorRef.current) createBinding(editorRef.current, provider)

      // 3. Cleanup: This triggers when the tab is closed or component unmounts
      return () => {
        // Explicitly clear local state before disconnecting
        provider.awareness.setLocalStateField("user", null)
        provider.disconnect()
        if (bindingRef.current) bindingRef.current.destroy()
        providerRef.current = null
        setUsers([]) 
      }
    }
  }, [username, ydoc])

  // LOGIN UI
  if (!username) {
    return (
      <main className="h-screen w-full bg-gray-950 flex items-center justify-center">
        <form onSubmit={handleJoin} className="flex flex-col gap-4 p-8 bg-gray-900 rounded-xl border border-gray-800">
          <h2 className="text-white text-center font-bold text-xl">Enter Room</h2>
          <input
            type="text"
            placeholder="Username"
            className="p-3 rounded-lg bg-gray-800 text-white border border-gray-700 outline-none"
            name="username"
            required
            autoComplete="off"
          />
          <button className="p-3 rounded-lg bg-amber-50 text-gray-950 font-bold hover:bg-amber-100 transition">
            Join
          </button>
        </form>
      </main>
    )
  }

  // MAIN EDITOR UI
  return (
    <main className="h-screen w-full bg-gray-950 flex gap-4 p-4">
      <aside className="h-full w-1/4 bg-amber-50 rounded-lg flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-300 bg-amber-100 flex justify-between items-center">
          <h2 className="font-bold">Online ({users.length})</h2>
          <button 
            onClick={() => window.location.reload()} 
            className="text-xs bg-red-500 text-white px-2 py-1 rounded"
          >
            Leave
          </button>
        </div>
        <ul className="p-4 flex-1 overflow-y-auto">
          {users.map((user, index) => (
            <li key={index} className="p-2 bg-gray-800 text-white rounded-md mb-2 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400"></div>
              {user.username}
            </li>
          ))}
        </ul>
      </aside>

      <section className="w-3/4 bg-neutral-800 rounded-lg overflow-hidden border border-gray-800">
        <Editor
          height="100%"
          defaultLanguage="javascript"
          theme="vs-dark"
          onMount={handleMount}
          options={{ automaticLayout: true }}
        />
      </section>
    </main>
  )
}

export default App