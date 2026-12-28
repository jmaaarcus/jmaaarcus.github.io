import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  GithubLogo,
  GraduationCap,
  HandGrabbing,
  Pause,
  Play,
  StarFour,
  X,
} from '@phosphor-icons/react'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import { profile, projects, type Project } from './portfolio'
import type { Model, mountScene } from './scene'
import { useProjectTransition, type ScrollPose } from './transition'
import './style.css'

function Sculpture({ model, motion, pose }: { model: Model; motion: boolean; pose: ScrollPose }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const instance = useRef<ReturnType<typeof mountScene> | null>(null)
  const animated = useRef(motion)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    animated.current = motion
    instance.current?.play(motion)
  }, [motion])
  useEffect(() => {
    const el = canvas.current!
    let closed = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        import('./scene')
          .then(({ mountScene }) => {
            if (closed) return
            instance.current = mountScene(el, model, animated.current, pose)
            el.classList.add('ready')
          })
          .catch(() => {
            if (!closed) setFailed(true)
          })
      },
      { rootMargin: '160px' },
    )
    observer.observe(el)
    return () => {
      closed = true
      observer.disconnect()
      instance.current?.dispose()
      instance.current = null
    }
  }, [model, pose])
  const hero = model === 'computer'
  if (failed)
    return (
      <div className={'fallback ' + model}>
        <img src="/icon.svg" alt="" />
      </div>
    )
  return (
    <canvas
      ref={canvas}
      className="sculpture"
      tabIndex={hero ? 0 : undefined}
      role={hero ? 'button' : undefined}
      aria-hidden={!hero}
      aria-label={
        hero
          ? 'Máy tính 3D. Kéo hoặc dùng phím trái và phải để xoay. Nhấn Enter để đổi biểu cảm.'
          : undefined
      }
    />
  )
}

function ProjectInfo({ project, close }: { project: Project; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    const scroll = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = scroll
      el.close()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="project-name"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <article>
        <div className="sheet-top" style={{ backgroundColor: project.color }}>
          <h2 id="project-name">{project.title}</h2>
          <button type="button" className="round-button" aria-label="Đóng" onClick={close}>
            <X weight="bold" size={23} />
          </button>
        </div>
        <div className="sheet-body">
          {project.description.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <a className="pill" href={project.link} target="_blank" rel="noreferrer">
            {project.action}
            <ArrowUpRight weight="bold" size={21} />
          </a>
        </div>
      </article>
    </dialog>
  )
}

function App() {
  const [selected, select] = useState<Project | null>(null)
  const [motion, play] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => play(!preference.matches)
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])
  useEffect(() => {
    document.documentElement.dataset.motion = motion ? 'on' : 'off'
  }, [motion])
  const moving = motion && !selected
  const page = useRef<HTMLElement>(null)
  const pose = useProjectTransition(page, motion)
  useEffect(() => {
    // A cold visit can resolve the fragment before React has mounted its target.
    const hash = location.hash
    if (hash !== '#du-an' && hash !== '#ve-minh') return
    const target = document.getElementById(hash.slice(1))
    const frame = requestAnimationFrame(() => {
      if (hash === location.hash && window.scrollY === 0) target?.scrollIntoView({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <>
      <a className="skip" href="#du-an">
        Đến các dự án
      </a>
      <main ref={page}>
        <div className="opening" id="dau-trang">
          <div className="cover">
            <header className="wrap flex items-center justify-between">
              <a href="#dau-trang" className="brand flex items-center" aria-label="Marcus, đầu trang">
                <img width={39} height={39} src="/icon.svg" alt="" />
                {profile.handle}
              </a>
              <nav className="flex items-center" aria-label="Điều hướng">
                <a href="#du-an" className="navlink">
                  Dự án
                </a>
                <a href="#ve-minh" className="navlink">
                  Về mình
                </a>
                <a
                  className="github inline-flex items-center"
                  target="_blank"
                  rel="noreferrer"
                  href={profile.github}
                  aria-label="GitHub"
                >
                  <GithubLogo size={21} weight="fill" className="github-logo" />
                  <span>GitHub</span>
                  <ArrowUpRight size={19} weight="bold" />
                </a>
              </nav>
            </header>
            <div className="hero wrap">
              <div className="intro">
                <h1>
                  Mình là
                  <br />
                  {profile.name}.
                </h1>
                <a href="#du-an" className="pill">
                  Xem dự án
                  <ArrowDown weight="bold" size={22} />
                </a>
              </div>
              <div className="showcase">
                <StarFour className="spark spark-a" weight="fill" />
                <StarFour className="spark spark-b" weight="fill" />
                <StarFour className="spark spark-c" weight="fill" />
                <div className="floor" />
                <div className="lens">
                  <Sculpture model="computer" motion={moving} pose={pose} />
                </div>
                <span className="hint">
                  <HandGrabbing size={20} weight="bold" />
                  Kéo để xoay
                </span>
              </div>
            </div>
            <div className="wrap controls">
              <button
                type="button"
                aria-label={motion ? 'Tạm dừng chuyển động' : 'Bật chuyển động'}
                title={motion ? 'Tạm dừng chuyển động' : 'Bật chuyển động'}
                className="round-button"
                onClick={() => play(!motion)}
              >
                {motion ? <Pause size={17} weight="fill" /> : <Play size={17} weight="fill" />}
              </button>
            </div>
          </div>
        </div>
        <section id="du-an">
          <div className="portal">
            <div className="wrap work">
              <h2>
                Dự án<sup>({projects.length.toString().padStart(2, '0')})</sup>
              </h2>
              <div className="projects grid grid-cols-1 md:grid-cols-2">
                {projects.map((p) => (
                  <button
                    key={p.id}
                    className="project"
                    onClick={() => select(p)}
                    style={{ backgroundColor: p.color }}
                    aria-haspopup="dialog"
                  >
                    <span className="project-view">
                      {p.artwork ? (
                        <Sculpture model={p.artwork} motion={moving} pose={pose} />
                      ) : (
                        <span className="letter">{p.title[0]}</span>
                      )}
                    </span>
                    <span className="details flex items-center justify-between">
                      <span>
                        <strong>{p.title}</strong>
                        <span className="summary">{p.summary}</span>
                      </span>
                      <span className="open">
                        <ArrowUpRight weight="bold" size={27} />
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section id="ve-minh" className="about">
          <div className="wrap grid md:grid-cols-2">
            <div className="profile">
              <h2>Về mình</h2>
              <div className="education">
                <GraduationCap weight="fill" aria-hidden="true" />
                <div>
                  <strong>{profile.education.program}</strong>
                  <span>{profile.education.school}</span>
                </div>
              </div>
            </div>
            <div>
              {profile.about.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <a className="pill" target="_blank" rel="noreferrer" href={profile.github}>
                <GithubLogo weight="fill" size={22} />@{profile.handle}
                <ArrowUpRight weight="bold" size={19} />
              </a>
            </div>
          </div>
          <footer className="wrap flex items-center justify-between">
            <span>
              © {new Date().getFullYear()} {profile.name}
            </span>
            <a href="#dau-trang" className="flex items-center gap-2">
              Đầu trang <ArrowUp size={18} weight="bold" />
            </a>
          </footer>
        </section>
      </main>
      {selected && <ProjectInfo project={selected} close={() => select(null)} />}
    </>
  )
}
const app = createRoot(document.getElementById('root')!)
app.render(<App />)
if (import.meta.hot) import.meta.hot.dispose(() => app.unmount())
