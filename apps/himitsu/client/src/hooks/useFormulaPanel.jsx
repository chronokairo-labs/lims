import { createContext, useContext, useState } from 'react';

const FormulaPanelContext = createContext();

export const FormulaPanelProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [formulas, setFormulas] = useState([]);
  const [title, setTitle] = useState('');

  const openPanel = (newTitle, newFormulas) => {
    setTitle(newTitle);
    setFormulas(newFormulas);
    setIsOpen(true);
  };

  const closePanel = () => {
    setIsOpen(false);
  };

  const togglePanel = () => {
    setIsOpen(prev => !prev);
  };

  return (
    <FormulaPanelContext.Provider value={{
      isOpen,
      formulas,
      title,
      openPanel,
      closePanel,
      togglePanel,
      setFormulas
    }}>
      {children}
    </FormulaPanelContext.Provider>
  );
};

export const useFormulaPanel = () => {
  const context = useContext(FormulaPanelContext);
  if (!context) {
    throw new Error('useFormulaPanel must be used within a FormulaPanelProvider');
  }
  return context;
};
