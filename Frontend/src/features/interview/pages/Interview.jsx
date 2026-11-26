import { useState } from 'react'
import { useParams } from 'react-router'
import { useInterview } from '../hooks/useInterview.js'
import '../style/interview.scss'

const sections = [
    { id: 'technical', label: 'Technical' },
    { id: 'behavioral', label: 'Behavioral' },
    { id: 'roadmap', label: 'Roadmap' },
]

const Question = ({ item, index }) => {
    const [ open, setOpen ] = useState(false)

    return (
        <div className='question'>
            <div className='question-head' onClick={() => setOpen(!open)}>
                <span className='num'>Q{index + 1}</span>
                <p>{item.question}</p>
                <span className='toggle'>{open ? '-' : '+'}</span>
            </div>
            {open && (
                <div className='question-body'>
                    <h4>Why they ask</h4>
                    <p>{item.intention}</p>
                    <h4>How to answer</h4>
                    <p>{item.answer}</p>
                </div>
            )}
        </div>
    )
}

const PlanDay = ({ day }) => (
    <div className='plan-day'>
        <h3><span className='day-tag'>Day {day.day}</span>{day.focus}</h3>
        <ul>
            {day.task.map((task, i) => (
                <li key={i}>{task}</li>
            ))}
        </ul>
    </div>
)

const Interview = () => {
    const [ activeTab, setActiveTab ] = useState('technical')
    const { report, loading, getResumePdf } = useInterview()
    const { interviewId } = useParams()

    if (loading || !report) {
        return (
            <main>
                <h1>Loading your interview plan...</h1>
            </main>
        )
    }

    const scoreClass =
        report.matchScore >= 80 ? 'score-high' :
            report.matchScore >= 60 ? 'score-mid' : 'score-low'

    return (
        <div className='interview-page'>
            <div className='interview-layout'>

                <nav className='side-nav'>
                    <div>
                        <p className='nav-title'>Sections</p>
                        {sections.map(item => (
                            <button
                                key={item.id}
                                className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                                onClick={() => setActiveTab(item.id)}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                    <button onClick={() => { getResumePdf(interviewId) }} className='button primary-button'>
                        Download resume
                    </button>
                </nav>

                <div className='content'>
                    {activeTab === 'technical' && (
                        <div>
                            <div className='content-head'>
                                <h2>Technical Questions</h2>
                                <span>{report.technicalQuestions.length} questions</span>
                            </div>
                            {report.technicalQuestions.map((q, i) => (
                                <Question key={i} item={q} index={i} />
                            ))}
                        </div>
                    )}

                    {activeTab === 'behavioral' && (
                        <div>
                            <div className='content-head'>
                                <h2>Behavioral Questions</h2>
                                <span>{report.behavioralQuestions.length} questions</span>
                            </div>
                            {report.behavioralQuestions.map((q, i) => (
                                <Question key={i} item={q} index={i} />
                            ))}
                        </div>
                    )}

                    {activeTab === 'roadmap' && (
                        <div>
                            <div className='content-head'>
                                <h2>Preparation Plan</h2>
                                <span>{report.preparationPlan.length} days</span>
                            </div>
                            {report.preparationPlan.map((day) => (
                                <PlanDay key={day.day} day={day} />
                            ))}
                        </div>
                    )}
                </div>

                <aside className='sidebar'>
                    <h3>Match score</h3>
                    <div className={`score-ring ${scoreClass}`}>
                        <span>{report.matchScore}%</span>
                    </div>

                    <h3>Skill gaps</h3>
                    <div className='gap-list'>
                        {report.skillGaps.map((gap, i) => (
                            <span key={i} className={`gap gap-${gap.severity}`}>{gap.skill}</span>
                        ))}
                    </div>
                </aside>

            </div>
        </div>
    )
}

export default Interview
