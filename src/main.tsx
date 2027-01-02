import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowDown, ArrowUp, ArrowUpRight, GithubLogo, StarFour } from '@phosphor-icons/react'
import '@fontsource-variable/inter-tight'
import { profile, projects } from './portfolio'
import { WritingList } from './essay/Essay'
import { library } from './essay/writings'
import { useReadingRoute } from '../sites/lilypad/src/reader/reading'
import { Resource } from './resources/Resource'
import { Reader } from '../sites/lilypad/src/reader/Reader'
import { Artwork, useProjectZoom } from './project'
import { mountScene, type Model } from './scene'
import { useProjectTransition, type ScrollPose } from './transition'
import { SiteFooter } from '../sites/lilypad/src/components/SiteFooter'
import './style.css'

function Sculpture({
  model,
  motion,
  pose,
}: {
  model: Model
  motion: boolean
  pose: ScrollPose
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const instance = useRef<Awaited<ReturnType<typeof mountScene>> | null>(null)
  const animated = useRef(motion)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    animated.current = motion
    instance.current?.play(motion)
  }, [motion])
  useEffect(() => {
    if (failed) return
    const el = canvas.current!
    let closed = false
    let warmup = 0, idle = 0
    const mount = async () => {
      try {
        // Give the computer the first frame before preparing the tiles.
        if (model !== 'computer' && pose.stage === 'intro') {
          const index = projects.findIndex(project => project.artwork === model)
          await new Promise<void>(resolve => {
            warmup = window.setTimeout(() => {
              if (window.requestIdleCallback && pose.stage === 'intro')
                idle = window.requestIdleCallback(() => resolve(), { timeout: 60 })
              else resolve()
            }, 70 * (1 + index))
          })
        }
        if (closed) return
        const scene = await mountScene(
          el, model, animated.current, pose,
          () => { if (!closed) el.classList.add('ready') },
          () => { if (!closed) setFailed(true) },
        )
        if (closed) return scene.dispose()
        instance.current = scene
        scene.play(animated.current)
      } catch {
        if (!closed) setFailed(true)
      }
    }
    // Every tile comes into the CRT at once, even those below the viewport.
    // Other visits (including reduced motion) can still lazy-load as usual.
    let observer: IntersectionObserver | undefined
    if (pose.stage === 'intro') void mount()
    else {
      observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return
        observer?.disconnect()
        void mount()
      }, { rootMargin: model === 'computer' ? '160px' : '90% 0px' })
      observer.observe(el)
    }
    return () => {
      closed = true
      window.clearTimeout(warmup)
      if (idle) window.cancelIdleCallback(idle)
      observer?.disconnect()
      instance.current?.dispose()
      instance.current = null
    }
  }, [model, pose, failed])
  const hero = model === 'computer'
  // The first-pose image remains visible if WebGL is unavailable.
  if (failed) return null
  return (
    <canvas
      ref={canvas}
      className="sculpture"
      tabIndex={hero ? 0 : undefined}
      role={hero ? 'button' : undefined}
      aria-hidden={!hero}
      aria-label={
        hero
          ? '3D computer. Drag or use the left and right arrow keys to rotate. Press Enter to change its expression.'
          : undefined
      }
    />
  )
}

function App() {
  const { reading, open, close, changePage } = useReadingRoute(library)
  const away = !!reading
  const [motion, setMotion] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => setMotion(!preference.matches)
    preference.addEventListener('change', change)
    return () => preference.removeEventListener('change', change)
  }, [])
  const moving = motion && !away
  const page = useRef<HTMLElement>(null)
  const pose = useProjectTransition(page, motion)
  const zoom = useProjectZoom(pose, motion)
  useEffect(() => {
    // A cold visit can resolve the fragment before React has mounted its target.
    const hash = location.hash
    if (!['#projects', '#writing', '#resource', '#contact'].includes(hash)) return
    const target = document.getElementById(hash.slice(1))
    const frame = requestAnimationFrame(() => {
      if (hash === location.hash && window.scrollY === 0) target?.scrollIntoView({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <>
      <a className="skip" hidden={away} href="#projects">
        Skip to projects
      </a>
      <main ref={page} inert={away}>
        <div className="opening" id="top">
          <div className="cover">
            <header className="site-header wrap flex items-center justify-between">
              <a
                href="#top"
                className="brand flex items-center"
                aria-label={profile.handle + ', back to top'}
              >
                <img width={39} height={39} src="/icon.svg" alt="" />
                <span>{profile.handle}</span>
              </a>
              <nav className="site-nav flex items-center" aria-label="Main navigation">
                <a href="#projects" className="navlink">
                  Projects
                </a>
                <a href="#writing" className="navlink">
                  Writings
                </a>
                <a href="#resource" className="navlink">
                  Resource
                </a>
                <a href="#contact" className="navlink">
                  Contact
                </a>
                <a
                  className="outline-link github inline-flex items-center"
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
                  <span className="greeting">Yo, I’m </span>
                  {profile.name}.
                </h1>
                <a href="#projects" className="pill">
                  See what I built
                  <ArrowDown weight="bold" size={18} />
                </a>
              </div>
              <div className="showcase">
                <StarFour className="spark spark-a" weight="fill" />
                <StarFour className="spark spark-b" weight="fill" />
                <StarFour className="spark spark-c" weight="fill" />
                <div className="floor" />
                <div className="lens">
                  <Sculpture model="computer" motion={moving} pose={pose} />
                  <img className="first-pose" src="/computer.webp" alt="" fetchPriority="high" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div id="projects">
          <div className="portal">
            <div className="gallery-nav wrap">
              <a href="#top" className="brand flex items-center" aria-label={profile.handle + ', back to top'}>
                <img width={39} height={39} src="/icon.svg" alt="" />
                {profile.handle}
              </a>
              <a href="#top" className="navlink inline-flex items-center gap-2">
                Back to top <ArrowUp weight="bold" size={16} />
              </a>
            </div>
            <div className="wrap work">
              <section className="project-list" aria-labelledby="projects-heading">
                <h2 id="projects-heading">Projects</h2>
                <div className="projects">
                  {projects.map((p) => (
                    <a
                      key={p.id}
                      className="project"
                      href={p.link}
                      onClick={zoom}
                      style={{ backgroundColor: p.color }}
                    >
                      <Artwork>
                        {p.artwork ? (
                          <>
                            <Sculpture model={p.artwork} motion={moving} pose={pose} />
                            <img className="first-pose" src={`/tiles/${p.artwork}.webp`} alt="" fetchPriority="low" />
                          </>
                        ) : (
                          <span className="letter">{p.title[0]}</span>
                        )}
                      </Artwork>
                      <span className="details">
                        <strong>{p.title}</strong>
                        <span className="summary">{p.summary}</span>
                      </span>
                      <span className="open" aria-hidden="true">
                        <ArrowUpRight weight="bold" size={27} />
                      </span>
                    </a>
                  ))}
                </div>
              </section>
              <WritingList open={open} />
              <Resource open={open} />
            </div>
            <SiteFooter />
          </div>
        </div>
      </main>
      {reading && (
        <Reader
          key={reading.writing.slug}
          writing={reading.writing}
          page={reading.page}
          changePage={changePage}
          motion={motion}
          close={close}
        />
      )}
    </>
  )
}
// Keep existing bookmarks, including links to a specific project or PDF page.
const previousSections = new Map([
  ['dau-trang', 'top'],
  ['du-an', 'projects'],
  ['bai-viet', 'writing'],
  ['tieu-luan', 'writing'],
  ['lien-he', 'contact'],
  ['ve-minh', 'contact'],
])
function updateBookmark() {
  const [old, ...rest] = location.hash.slice(1).split('/')
  const section = previousSections.get(old)
  if ((section ?? old) === 'projects' && rest.length === 1) {
    const project = projects.find((item) => item.id === rest[0])
    if (project) return location.replace(project.link)
  }
  if (!section) return
  history.replaceState(history.state, '', '#' + [section, ...rest].join('/'))
  if (!rest.length) document.getElementById(section)?.scrollIntoView({ behavior: 'instant' })
}
updateBookmark()
window.addEventListener('hashchange', updateBookmark)

const app = createRoot(document.getElementById('root')!)
app.render(<App />)
if (import.meta.hot) import.meta.hot.dispose(() => {
  window.removeEventListener('hashchange', updateBookmark)
  app.unmount()
})
