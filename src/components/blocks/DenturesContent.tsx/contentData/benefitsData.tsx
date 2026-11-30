import { FaTooth } from 'react-icons/fa';
import { GiStethoscope } from 'react-icons/gi';
import { IoHappy } from 'react-icons/io5';

export default {
  title: 'How Dentures Can Help',
  description:
    'Replacing missing teeth can make a difference to how you eat, speak and feel about your smile.',

  content: [
    {
      id: 1,
      icon: <GiStethoscope className='h-12 w-12 text-gold' />,
      header: 'Eating',
      text: 'Dentures can make chewing easier once you get used to wearing them.',
    },
    {
      id: 2,
      icon: <FaTooth className='h-12 w-12 text-gold' />,
      header: 'Speaking',
      text: 'If missing teeth make certain sounds harder to pronounce, dentures may help as you get used to speaking with them.',
    },
    {
      id: 3,
      icon: <IoHappy className='h-12 w-12 text-gold' />,
      header: 'Smiling',
      text: 'Dentures fill gaps left by missing teeth, which may help you feel more comfortable smiling.',
    },
  ],
};
