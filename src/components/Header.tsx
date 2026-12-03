import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Header.css';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({ title, showBack = true, onBack, rightAction }) => {
  const navigate = useNavigate();

  return (
    <header className="header glass">
      {showBack && (
        <button className="btn-icon header-back" onClick={onBack || (() => navigate(-1))}>
          <ArrowLeft size={20} />
        </button>
      )}
      <motion.h1 
        className="header-title"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {title}
      </motion.h1>
      {rightAction ? (
        <div className="header-right-action">{rightAction}</div>
      ) : (
        showBack && <div className="header-spacer" />
      )}
    </header>
  );
};

export default Header;
