interface CourseListProps {
  courses: {[key : string]: any };
}

type CardProps = {
    termNum: string;
    title: string;
    meets: string;
};

const CourseList = ({courses} : CourseListProps) => {
    return (
        <div>
            {Object.entries(courses).map(([id, course]) => (

                <CardProps key={id} 
                            termNum={`${course.term} CS ${course.number}`} 
                            title={course.title} 
                            meets={course.meets} 
                />

            

            ))}
        </div>
    ); 
};

export default CourseList;