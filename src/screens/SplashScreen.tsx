import React from 'react';
import { motion } from 'motion/react';
import { HardHat } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({ onFinish }: SplashScreenProps) {
  React.useEffect(() => {
    const timer = setTimeout(onFinish, 2500);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[450px] md:min-h-[600px] bg-white">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative"
      >
        <div className="w-24 h-24 bg-primary rounded-3xl flex items-center justify-center shadow-lg shadow-primary/20">
          <HardHat className="text-white w-12 h-12" />
        </div>
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.2, 0.5, 0.2]
          }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute -inset-4 bg-primary/10 rounded-full -z-10"
        />
      </motion.div>
      
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="mt-8 text-center"
      >
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">BuildTrust</h1>
        <p className="text-slate-500 mt-2 font-medium">Build Your Dream with Trusted Workers</p>
      </motion.div>
      
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: 120 }}
        transition={{ delay: 1, duration: 1 }}
        className="h-1 bg-primary/20 rounded-full mt-12 overflow-hidden"
      >
        <motion.div
          animate={{ x: [-120, 120] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          className="h-full w-1/2 bg-primary rounded-full"
        />
      </motion.div>
    </div>
  );
}
