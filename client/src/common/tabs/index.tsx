import { Children, isValidElement, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import './index.scss';

interface TabsContainerProps {
  active: number;
  children: ReactElement<{ title?: ReactNode }>[];
}

const TabsContainer = (props: TabsContainerProps) => {
  const [activeTab, selectTab] = useState(props.active);

  function handleChange(index: number) {
    selectTab(index);
  }

  return (
    <div>
      <ul className="tab-header">
        {props.children.map((elem, index) => {
          const style = index === activeTab ? 'selected' : '';
          return (
            <li className={style} key={index} onClick={() => handleChange(index)}>
              {elem.props.title}
            </li>
          );
        })}
      </ul>
      <div className="tab">{props.children[activeTab]}</div>
    </div>
  );
};

export default TabsContainer;
