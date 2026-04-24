import React from 'react';
import { ExternalLink, Globe, FileCheck, Calendar } from 'lucide-react';
import { motion } from 'motion/react';

const resources = [
  {
    title: 'Voter Registration',
    desc: 'Verify or update your voter details',
    url: 'https://voters.eci.gov.in',
    icon: <Globe className="w-4 h-4" />,
    color: 'text-blue-500'
  },
  {
    title: 'Candidate Affidavits',
    desc: 'Review legal and financial filings',
    url: 'https://affidavit.eci.gov.in',
    icon: <FileCheck className="w-4 h-4" />,
    color: 'text-purple-500'
  },
  {
    title: 'Election Schedule',
    desc: 'Key dates and phase timings',
    url: 'https://eci.gov.in/elections/election-schedule/',
    icon: <Calendar className="w-4 h-4" />,
    color: 'text-green-500'
  }
];

const OfficialResources: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-pulse" />
        <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Official ECI Resources</h3>
      </div>
      
      <div className="space-y-3">
        {resources.map((res) => (
          <motion.a
            key={res.title}
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ x: 4 }}
            className="block p-4 rounded-2xl bg-gray-900/50 border border-gray-800 hover:border-blue-500/50 transition-all group shadow-sm"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl bg-gray-800 ${res.color} group-hover:scale-110 transition-transform`}>
                  {res.icon}
                </div>
                <div>
                  <p className="text-xs font-black text-gray-200 uppercase tracking-tight">{res.title}</p>
                  <p className="text-[9px] text-gray-500 font-medium leading-none mt-1">{res.desc}</p>
                </div>
              </div>
              <ExternalLink className="w-3 h-3 text-gray-700 group-hover:text-blue-400 transition-colors" />
            </div>
          </motion.a>
        ))}
      </div>
      
      <div className="pt-2">
        <p className="text-[8px] text-gray-600 font-bold uppercase tracking-widest leading-relaxed">
          * External links lead to government-operated portals for official voter actions.
        </p>
      </div>
    </div>
  );
};

export default OfficialResources;
