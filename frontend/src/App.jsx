import { useRef, useState } from 'react'
import './App.css'

// CNC VectorLab — Editor, CAD theme (progeCAD jaisa layout, apne naam/icons ke sath)
//
// Layout:
// - Upar: title bar + ribbon tabs (Home, 2D Draw, Insert...) + tool groups
// - Left: Properties panel
// - Beech: dark grid canvas, red/green axis lines ke sath
// - Right: Tool Palettes (Polyline, Rectangle, Polygon, Arc, Circle...)
// - Neeche: Command line + Model/Layout tabs + status bar (mouse ke X, Y)
//
// Tool chuno, canvas par click karo, shape ban jayegi.
// Canvas 800 x 500 hai, baad mein 1 unit = 1 mm rakhenge.
// Screen par nazar ane wala saara text English mein hai.

let nextId = 3

const startingShapes = [
  { id: 1, type: 'rectangle', x: 120, y: 110, width: 220, height: 140 },
  { id: 2, type: 'circle', x: 520, y: 230, width: 160, height: 160 },
]

const ribbonTabs = ['Home', '2D Draw', 'Insert', 'Annotate', 'Layout', 'View', 'Settings']

// Right wali Tool Palettes ki list (screenshot wale order mein)
const paletteTools = [
  { id: 'polyline', label: 'Polyline' },
  { id: 'construction', label: 'Construction Line' },
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'polygon', label: 'Polygon' },
  { id: 'arc', label: 'Arc' },
  { id: 'circle', label: 'Circle' },
  { id: 'spline', label: 'Spline' },
  { id: 'ellipse', label: 'Ellipse' },
  { id: 'point', label: 'Multiple Point' },
]

export default function App() {
  const [tab, setTab] = useState('2D Draw')
  const [tool, setTool] = useState('select')
  const [shapes, setShapes] = useState(startingShapes)
  const [selectedId, setSelectedId] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const [command, setCommand] = useState('Command: Ready. Pick a tool and click on the canvas.')
  const historyRef = useRef([])

  const selected = shapes.find((shape) => shape.id === selectedId) || null

  function remember() {
    historyRef.current.push(shapes)
  }

  function undo() {
    const previous = historyRef.current.pop()
    if (previous) {
      setShapes(previous)
      setSelectedId(null)
      setCommand('Command: UNDO — last change reverted.')
    }
  }

  function pickTool(nextTool, label) {
    setTool(nextTool)
    setCommand(`Command: ${label.toUpperCase()} — click on the canvas to place the shape.`)
  }

  // Screen ke click ko canvas ke number (x, y) mein badlo.
  function canvasPoint(event) {
    const box = event.currentTarget.getBoundingClientRect()
    return {
      x: Math.round(((event.clientX - box.left) / box.width) * 800),
      y: Math.round(((event.clientY - box.top) / box.height) * 500),
    }
  }

  function handleCanvasClick(event) {
    if (tool === 'select') {
      setSelectedId(null)
      setCommand('Command: No shape selected.')
      return
    }
    const { x, y } = canvasPoint(event)
    remember()
    const shape = { id: nextId++, type: tool, x, y, width: 120, height: 80 }
    if (tool === 'circle' || tool === 'polygon') {
      shape.width = 110
      shape.height = 110
    }
    if (tool === 'point') {
      shape.width = 6
      shape.height = 6
    }
    setShapes([...shapes, shape])
    setSelectedId(shape.id)
    setCommand(`Command: ${tool} created at X=${x} Y=${y}. Click again to add another.`)
  }

  function deleteSelected() {
    if (!selected) return
    remember()
    setShapes(shapes.filter((shape) => shape.id !== selected.id))
    setSelectedId(null)
    setCommand('Command: ERASE — shape deleted.')
  }

  // Har shape ko SVG mein draw karna. Nayi shape type yahan add hoti hai.
  function drawShape(shape) {
    const className = shape.id === selectedId ? 'shape selected' : 'shape'
    const onClick = (event) => {
      event.stopPropagation()
      setSelectedId(shape.id)
      setCommand(`Command: ${shape.type} #${shape.id} selected.`)
    }
    const { x, y, width: w, height: h } = shape

    switch (shape.type) {
      case 'circle':
        return <circle key={shape.id} cx={x + w / 2} cy={y + h / 2} r={w / 2} className={className} onClick={onClick} />
      case 'ellipse':
        return <ellipse key={shape.id} cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} className={className} onClick={onClick} />
      case 'line':
        return <line key={shape.id} x1={x} y1={y + h} x2={x + w} y2={y} className={className} onClick={onClick} />
      case 'construction':
        return <line key={shape.id} x1={0} y1={y} x2={800} y2={y} className={`${className} dashed`} onClick={onClick} />
      case 'polyline':
        return (
          <polyline
            key={shape.id}
            points={`${x},${y + h} ${x + w * 0.3},${y} ${x + w * 0.6},${y + h * 0.7} ${x + w},${y + h * 0.2}`}
            className={className}
            onClick={onClick}
          />
        )
      case 'polygon': {
        const points = []
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i - Math.PI / 2
          points.push(`${x + w / 2 + (w / 2) * Math.cos(angle)},${y + h / 2 + (h / 2) * Math.sin(angle)}`)
        }
        return <polygon key={shape.id} points={points.join(' ')} className={className} onClick={onClick} />
      }
      case 'arc':
      case 'spline':
        return (
          <path
            key={shape.id}
            d={`M ${x} ${y + h} Q ${x + w / 2} ${y - h * 0.4} ${x + w} ${y + h}`}
            className={className}
            onClick={onClick}
          />
        )
      case 'point':
        return <circle key={shape.id} cx={x} cy={y} r={3} className={`${className} point`} onClick={onClick} />
      case 'text':
        return (
          <text key={shape.id} x={x} y={y} className="shape-text" onClick={onClick}>
            VectorLab
          </text>
        )
      default:
        return <rect key={shape.id} x={x} y={y} width={w} height={h} className={className} onClick={onClick} />
    }
  }

  return (
    <div className="editor">
      {/* Upar wali title bar */}
      <header className="titlebar">
        <span className="logo">CNC VectorLab</span>
        <span className="doc-name">Drawing1 — [2D Wireframe]</span>
        <span className="titlebar-right">Accuracy first · AI second · Export third</span>
      </header>

      {/* Ribbon tabs */}
      <nav className="ribbon-tabs">
        {ribbonTabs.map((name) => (
          <button key={name} className={tab === name ? 'tab active' : 'tab'} onClick={() => setTab(name)}>
            {name}
          </button>
        ))}
      </nav>

      {/* Ribbon tool groups */}
      <div className="ribbon">
        <div className="ribbon-group">
          <div className="ribbon-tools">
            <button className={tool === 'select' ? 'tool active' : 'tool'} onClick={() => pickTool('select', 'Select')}>
              <span className="icon icon-select" />Select
            </button>
            <button className={tool === 'line' ? 'tool active' : 'tool'} onClick={() => pickTool('line', 'Line')}>
              <span className="icon icon-line" />Line
            </button>
            <button className={tool === 'polyline' ? 'tool active' : 'tool'} onClick={() => pickTool('polyline', 'Polyline')}>
              <span className="icon icon-polyline" />Polyline
            </button>
            <button className={tool === 'circle' ? 'tool active' : 'tool'} onClick={() => pickTool('circle', 'Circle')}>
              <span className="icon icon-circle" />Circle
            </button>
            <button className={tool === 'arc' ? 'tool active' : 'tool'} onClick={() => pickTool('arc', 'Arc')}>
              <span className="icon icon-arc" />Arc
            </button>
            <button className={tool === 'rectangle' ? 'tool active' : 'tool'} onClick={() => pickTool('rectangle', 'Rectangle')}>
              <span className="icon icon-rect" />Rectangle
            </button>
          </div>
          <div className="group-label">Draw</div>
        </div>

        <div className="ribbon-group">
          <div className="ribbon-tools">
            <button className="tool" onClick={undo}><span className="icon icon-undo" />Undo</button>
            <button className="tool" onClick={deleteSelected}><span className="icon icon-erase" />Erase</button>
            <button className="tool" onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}><span className="icon icon-zoomout" />Zoom -</button>
            <button className="tool" onClick={() => setZoom(Math.min(2, zoom + 0.1))}><span className="icon icon-zoomin" />Zoom +</button>
          </div>
          <div className="group-label">Modify</div>
        </div>

        <div className="ribbon-group">
          <div className="ribbon-tools">
            <button className={tool === 'text' ? 'tool active' : 'tool'} onClick={() => pickTool('text', 'Text')}>
              <span className="icon icon-text">A</span>Text
            </button>
            <button className="tool" onClick={() => setCommand('Command: Layers are listed in the left panel.')}>
              <span className="icon icon-layers" />Layers
            </button>
            <button className="tool" onClick={() => setCommand('Command: Properties are in the left panel.')}>
              <span className="icon icon-props" />Properties
            </button>
          </div>
          <div className="group-label">Annotation</div>
        </div>
      </div>

      <div className="workspace">
        {/* Left: Properties */}
        <aside className="properties">
          <div className="panel-title">PROPERTIES</div>
          <div className="prop-select">{selected ? `${selected.type} #${selected.id}` : 'No selection'}</div>
          <div className="prop-section">General</div>
          <div className="prop-row"><span>Color</span><span>ByLayer</span></div>
          <div className="prop-row"><span>Layer</span><span>0</span></div>
          <div className="prop-row"><span>Linetype</span><span>ByLayer</span></div>
          <div className="prop-row"><span>Lineweight</span><span>ByLayer</span></div>
          <div className="prop-row"><span>Thickness</span><span>0</span></div>
          <div className="prop-section">Geometry (mm)</div>
          {selected ? (
            <>
              <div className="prop-row"><span>X</span><span>{selected.x}</span></div>
              <div className="prop-row"><span>Y</span><span>{selected.y}</span></div>
              <div className="prop-row"><span>Width</span><span>{selected.width}</span></div>
              <div className="prop-row"><span>Height</span><span>{selected.height}</span></div>
              <button className="danger" onClick={deleteSelected}>Delete shape</button>
            </>
          ) : (
            <p className="hint">Select a shape to see its details here.</p>
          )}
          <div className="prop-section">Layers</div>
          {shapes.map((shape) => (
            <button
              key={shape.id}
              className={shape.id === selectedId ? 'layer active' : 'layer'}
              onClick={() => setSelectedId(shape.id)}
            >
              {shape.type} #{shape.id}
            </button>
          ))}
        </aside>

        {/* Beech: canvas */}
        <main className="canvas-area">
          <div className="canvas-label">[Top] [2D Wireframe]</div>
          <svg
            className="canvas"
            viewBox="0 0 800 500"
            style={{ transform: `scale(${zoom})` }}
            onClick={handleCanvasClick}
            onMouseMove={(event) => setMouse(canvasPoint(event))}
          >
            <defs>
              <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
                <path d="M 25 0 L 0 0 0 25" fill="none" stroke="#313a47" strokeWidth="1" />
              </pattern>
            </defs>
            <rect x="0" y="0" width="800" height="500" fill="url(#grid)" />
            {/* CAD wali axis lines: neeche red (X), left green (Y) */}
            <line x1="30" y1="470" x2="800" y2="470" stroke="#c0392b" strokeWidth="1.5" />
            <line x1="30" y1="0" x2="30" y2="470" stroke="#27ae60" strokeWidth="1.5" />
            {shapes.map(drawShape)}
          </svg>
        </main>

        {/* Right: Tool Palettes */}
        <aside className="palettes">
          <div className="panel-title">TOOL PALETTES — ALL PALETTES</div>
          <div className="palette-body">
            <div className="palette-side">Draw</div>
            <div className="palette-list">
              {paletteTools.map((item) => (
                <button
                  key={item.id}
                  className={tool === item.id ? 'palette-tool active' : 'palette-tool'}
                  onClick={() => pickTool(item.id, item.label)}
                >
                  <span className={`icon icon-${item.id}`} />
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Neeche: Model/Layout tabs, command line, status bar */}
      <div className="bottombar">
        <div className="layout-tabs">
          <span className="layout-tab active">Model</span>
          <span className="layout-tab">Layout1</span>
          <span className="layout-tab">Layout2</span>
        </div>
        <div className="command-line">{command}</div>
        <div className="statusbar">
          <span className="coords">{mouse.x}.0000, {mouse.y}.0000, 0.0000</span>
          <span>GRID</span>
          <span>SNAP</span>
          <span>ORTHO</span>
          <span>MODEL</span>
          <span>Zoom {Math.round(zoom * 100)}%</span>
        </div>
      </div>
    </div>
  )
}