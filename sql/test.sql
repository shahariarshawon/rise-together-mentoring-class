
create table departments (
    id uuid primary key default gen_random_uuid(),
    name text
)

create table departments (
    id serial primary key,
    name text
)

create table students (
    id serial primary key,
    department_id int references departments(id),
    name text
)

drop table departments cascade
drop table students


insert into departments(name)
values
('cse'),
('eee'),
('bme'),
('ce'),
('nse')

select * from departments


insert into students (department_id,name)
values
(1,'rahim'),
(4,'kahim'),
(5,'hakim'),
(2,'dalim')

select * from students

-- left join
SELECT s.name, d.name
FROM students s
LEFT JOIN departments d
ON s.department_id = d.id;

-- right join
SELECT s.name, d.name
FROM students s
RIGHT JOIN departments d
ON s.department_id = d.id;

-- inner join
select students.id, students.name, departments.name
from students
inner join departments
on students.department_id=departments.id

-- full join
SELECT s.name, d.name
FROM students s
FULL JOIN departments d
ON s.department_id = d.id;



drop table users


-- one-to-one relationship
create table users(
    id serial primary key,
    name text
)

create table user_profiles(
    id serial primary key,
    bio text,
    user_id int unique references users(id)

)

insert into users
values
('ami'),
('tmi'),
('se'),
('tahara')
