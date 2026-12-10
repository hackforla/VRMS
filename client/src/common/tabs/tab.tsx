import type { ReactNode } from 'react';
import './index.scss';

// `title` is read by TabsContainer from this element's props, not rendered here.
const Tab = (props: { title?: ReactNode; children?: ReactNode }) => {
  return <div>{props.children}</div>;
};

export default Tab;
