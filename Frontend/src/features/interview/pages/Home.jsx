import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useInterview } from '../hooks/useInterview.js'
import '../style/home.scss'

const Home = () => {

    const { loading, generateReport, reports } = useInterview()
    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const [ resumeFile, setResumeFile ] = useState(null)

    const navigate = useNavigate()

    const handleGenerateReport = async () => {
        if (!jobDescription.trim() || !resumeFile) {
            alert("Please add the job description and upload your resume PDF")
            return
        }
        const data = await generateReport({ jobDescription, selfDescription, resumeFile })
        if (data) {
            navigate(`/interview/${data._id}`)
        }
    }

    if (loading) {
        return (
            <main>
                <h1>Loading your interview plan...</h1>
            </main>
        )
    }

    return (
        <div className='home'>

            <header className='home-header'>
                <h1>Prepare for your <span className='highlight'>interview</span></h1>
                <p>Paste a job description and upload your resume to get likely questions, your skill gaps and a day-wise prep plan.</p>
            </header>

            <div className='form-card'>
                <div className='form-columns'>

                    <div className='form-column'>
                        <h2>Job description</h2>
                        <textarea
                            value={jobDescription}
                            onChange={(e) => { setJobDescription(e.target.value) }}
                            placeholder='Paste the job description here'
                            maxLength={5000}
                        />
                        <p className='counter'>{jobDescription.length} / 5000</p>
                    </div>

                    <div className='form-column'>
                        <h2>Your profile</h2>

                        <label className='upload-box' htmlFor='resume'>
                            {resumeFile ? resumeFile.name : 'Click to choose your resume (PDF, max 5MB)'}
                            <input
                                hidden
                                type='file'
                                id='resume'
                                name='resume'
                                accept='.pdf'
                                onChange={(e) => { setResumeFile(e.target.files[ 0 ]) }}
                            />
                        </label>

                        <label className='field-label' htmlFor='selfDescription'>About you (optional)</label>
                        <textarea
                            className='short'
                            id='selfDescription'
                            value={selfDescription}
                            onChange={(e) => { setSelfDescription(e.target.value) }}
                            placeholder='A few lines about your experience and skills'
                        />
                    </div>

                </div>

                <div className='form-footer'>
                    <span>Takes around 30 seconds</span>
                    <button onClick={handleGenerateReport} className='button primary-button'>Generate plan</button>
                </div>
            </div>

            {reports.length > 0 && (
                <section className='recent'>
                    <h2>Previous plans</h2>
                    <ul className='recent-list'>
                        {reports.map(report => (
                            <li key={report._id} className='recent-item' onClick={() => navigate(`/interview/${report._id}`)}>
                                <h3>{report.title || 'Untitled position'}</h3>
                                <p className='date'>{new Date(report.createdAt).toLocaleDateString()}</p>
                                <p className={`score ${report.matchScore >= 80 ? 'score-high' : report.matchScore >= 60 ? 'score-mid' : 'score-low'}`}>Match score: {report.matchScore}%</p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

        </div>
    )
}

export default Home
