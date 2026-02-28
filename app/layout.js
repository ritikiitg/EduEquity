import './globals.css';
import Navbar from '@/components/Navbar';

export const metadata = {
    title: 'EduEquity AI — Public School Resource Gap Mapper',
    description: 'AI-powered tool analyzing district-level education data to identify under-supported schools with explainable prioritization scores and fairness checks across demographics.',
    keywords: 'education, equity, AI, school funding, public interest, transparency, fairness',
    openGraph: {
        title: 'EduEquity AI — Public School Resource Gap Mapper',
        description: 'Identify under-supported school districts with AI-driven risk scores and fairness auditing.',
        type: 'website',
    },
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>
                <Navbar />
                <main>{children}</main>
                <footer className="footer">
                    <p>EduEquity AI — Built for public interest using open education data patterns • Devpost Hackathon 2026</p>
                    <p style={{ marginTop: '0.5rem' }}>
                        Data modeled after{' '}
                        <a href="https://nces.ed.gov/ccd/" target="_blank" rel="noopener noreferrer">
                            NCES Common Core of Data
                        </a>
                    </p>
                </footer>
            </body>
        </html>
    );
}
