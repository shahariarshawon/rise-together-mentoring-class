CREATE TABLE users (
    id INT,
    name TEXT,
    email TEXT UNIQUE
)

drop table users cascade

INSERT INTO users (id,name, email)
values 
(12314,'akm3','akm124.com'),
(121314,'akm4','akm152.com'),
(12334,'akm5','akm162.com'),
(12334,'akm6','akm172.com')

SELECT name, email FROM users

update users
set email='akm_email'
where name = 'akm4'

delete from users
where name = 'akm4'



drop table departments cascade
drop table students

-- departments
create table departments(
    id serial primary key,
    name text
)

-- students
create table students(
    id serial primary key,
    department_id int not null references departments(id),
    name text
)

insert into departments(name)
values 
('EEE'),
('BME'),
('CSE'),
('NSE'),
('NAME'),
('CE')

select * from departments

insert into students(department_id, name)
values 
(1,'rakib'),
(1,'new_user'),
(4,'rahim'),
(1,'karim'),
(3,'jashim'),
(6,'dalim'),
(6,'halim')

select students.id, students.name,departments.name from students
inner join departments
on students.department_id=departments.id

select students.name,departments.name from students
full join departments
on students.department_id=departments.id

select students.name,departments.name from students
left join departments
on students.department_id=departments.id

select students.name,departments.name from students
right join departments
on students.department_id=departments.id

select name, department_id, id  from students
order by id asc


select name, department_id, id  from students
where id between 1 and 10


select name, department_id, id  from students
where name like 'm%'

select name, department_id, id  from students
where name like '%m'

select name, department_id, id  from students
where name ilike '%M'

select name, department_id, id  from students
where name ilike '%li%'


select department_id, count(*) as total_students from students
group by department_id



select departments.name, count(*) as total_students from students
inner join departments
on students.department_id=departments.id
group by departments.name



select * from students

-- where name ilike '%li%'


-- electronics -> computer 
                -- -> mobile




-- one to one relation
-- one to many relation
-- many to many relation

