
import { useState, useRef } from 'react'
import {
  DndContext,
  useDraggable,
  useDroppable,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core'

import {
  GripVertical,
  MapPin,
  Bookmark,
  Send,
  ClipboardList,
  MessageCircle,
  Trophy,
  XCircle,
  Archive,
  ArrowRight
} from 'lucide-react'

import { supabase } from '../lib/supabase'

const stages = [
  {
    name: 'Saved',
    icon: Bookmark,
    color: '#e8e3db'
  },
  {
    name: 'Applied',
    icon: Send,
    color: '#c8b8f4'
  },
  {
    name: 'Assessment',
    icon: ClipboardList,
    color: '#f7d96c'
  },
  {
    name: 'Interview',
    icon: MessageCircle,
    color: '#f47750'
  },
  {
    name: 'Offer',
    icon: Trophy,
    color: '#bbd5a3'
  },
  {
    name: 'Rejected',
    icon: XCircle,
    color: '#ebc1c1'
  },
  {
    name: 'Withdrawn',
    icon: Archive,
    color: '#ddd9d3'
  }
]

const colors = [
  'lilac',
  'butter',
  'papaya',
  'pistachio'
]

/* APPLICATION CARD CONTENT */

function CardContent({
  application,
  index = 0
}) {
  return (
    <>
      <div className="kanban-card-company">
        <div
          className={`company-avatar ${
            colors[index % colors.length]
          }`}
        >
          {application.company.charAt(0).toUpperCase()}
        </div>

        <strong>{application.company}</strong>
      </div>

      <h3>{application.position}</h3>

      {application.location && (
        <p className="kanban-location">
          <MapPin size={12} />
          {application.location}
        </p>
      )}

      {!!application.skills?.length && (
        <div className="kanban-skills">
          {application.skills.slice(0, 2).map(
            (skill, index) => (
              <span key={`${skill}-${index}`}>
                {skill}
              </span>
            )
          )}
        </div>
      )}
    </>
  )
}

/* DRAGGABLE APPLICATION CARD */

function PipelineCard({
  application,
  index,
  onStatusChange,
  saving
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    isDragging
  } = useDraggable({
    id: application.id,
    disabled: saving
  })

  return (
    <article
      ref={setNodeRef}
      className={`kanban-card ${
        isDragging ? 'dragging' : ''
      }`}
    >
      <button
        ref={setActivatorNodeRef}
        className="drag-handle"
        disabled={saving}
        {...listeners}
        {...attributes}
        aria-label={`Move ${application.company} application`}
        title="Drag to another stage"
      >
        <GripVertical size={17} />
      </button>

      <CardContent
        application={application}
        index={index}
      />

      <div className="kanban-card-footer">
        <select
          value={application.status}
          disabled={saving}
          onChange={event =>
            onStatusChange(
              application.id,
              event.target.value
            )
          }
          aria-label={`Change status for ${application.company}`}
        >
          {stages.map(stage => (
            <option
              key={stage.name}
              value={stage.name}
            >
              {stage.name}
            </option>
          ))}
        </select>

        <ArrowRight size={13} />
      </div>
    </article>
  )
}

/* DROPPABLE RECRUITMENT COLUMN */

function PipelineColumn({
  stage,
  applications,
  onStatusChange,
  saving
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: stage.name,
    disabled: saving
  })

  const Icon = stage.icon

  return (
    <section
      ref={setNodeRef}
      className={`kanban-column ${
        isOver ? 'drag-over' : ''
      }`}
    >
      <div
        className="kanban-column-header"
        style={{ backgroundColor: stage.color }}
      >
        <Icon size={16} />

        <h2>{stage.name}</h2>

        <span className="kanban-count">
          {applications.length}
        </span>
      </div>

      <div className="kanban-column-content">
        {applications.map((application, index) => (
          <PipelineCard
            key={application.id}
            application={application}
            index={index}
            onStatusChange={onStatusChange}
            saving={saving}
          />
        ))}

        {applications.length === 0 && (
          <div className="kanban-empty">
            <p>No applications</p>
            <span>Drop a card here</span>
          </div>
        )}
      </div>
    </section>
  )
}

/* MAIN PIPELINE COMPONENT */

export default function Pipeline({
  applications,
  setApplications
}) {
  const [activeId, setActiveId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const savingRef = useRef(false)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5
      }
    }),
    useSensor(KeyboardSensor)
  )

  const activeApplication = applications.find(
    app => app.id === activeId
  )

  async function updateStatus(id, newStatus) {
    const application = applications.find(
      app => app.id === id
    )

    if (
      !application ||
      application.status === newStatus ||
      savingRef.current ||
      !stages.some(stage => stage.name === newStatus)
    ) {
      return
    }

    savingRef.current = true
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const { data, error } = await supabase
        .from('applications')
        .update({
          status: newStatus
        })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      setApplications(previous =>
        previous.map(app =>
          app.id === id ? data : app
        )
      )

      setSuccess(
        `${application.company} moved to ${newStatus}.`
      )
    } catch (err) {
      setError(
        err.message || 'Unable to update application status.'
      )
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }

  function handleDragStart(event) {
    setActiveId(event.active.id)
    setSuccess('')
    setError('')
  }

  function handleDragEnd(event) {
    const { active, over } = event

    setActiveId(null)

    if (!over) return

    updateStatus(active.id, over.id)
  }

  function handleDragCancel() {
    setActiveId(null)
  }

  const activeCount = applications.filter(app =>
    ['Applied', 'Assessment', 'Interview']
      .includes(app.status)
  ).length

  const offerCount = applications.filter(
    app => app.status === 'Offer'
  ).length

  return (
    <section className="pipeline-page">

      {/* PAGE HEADER */}

      <div className="page-heading">
        <div>
          <p className="eyebrow">
            THE CAREER EDIT — 03
          </p>

          <h1>Make your moves.</h1>

          <p className="subtitle">
            From first application to final offer.
          </p>
        </div>
      </div>

      {/* PIPELINE SUMMARY */}

      <div className="pipeline-mini-stats">
        <div>
          <span>Total opportunities</span>
          <strong>{applications.length}</strong>
        </div>

        <div>
          <span>In progress</span>
          <strong>{activeCount}</strong>
        </div>

        <div>
          <span>Offers received</span>
          <strong>{offerCount}</strong>
        </div>
      </div>

      {/* INSTRUCTIONS */}

      <div className="pipeline-instructions">
        <GripVertical size={17} />

        <p>
          Drag applications between stages or use
          the status dropdown to update your progress.
        </p>

        {saving && (
          <span className="pipeline-saving">
            Saving...
          </span>
        )}
      </div>

      {/* FEEDBACK MESSAGES */}

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {success && (
        <p className="success-message" role="status">
          {success}
        </p>
      )}

      {/* KANBAN BOARD */}

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="kanban-board">
          {stages.map(stage => (
            <PipelineColumn
              key={stage.name}
              stage={stage}
              applications={applications.filter(
                app => app.status === stage.name
              )}
              onStatusChange={updateStatus}
              saving={saving}
            />
          ))}
        </div>

        <DragOverlay>
          {activeApplication && (
            <article className="kanban-card drag-preview">
              <CardContent
                application={activeApplication}
              />
            </article>
          )}
        </DragOverlay>
      </DndContext>

      <p className="pipeline-scroll-hint">
        Scroll horizontally to explore all seven stages.
      </p>

    </section>
  )
}
