import React,{useState,useEffect} from "react";
import {GoogleGenerativeAI} from "@google/generative-ai"
export default function App(){

const [lastPeriod,setLastPeriod]=useState("");
const [cycleLength,setCycleLength]=useState(28);
const[messages,setMessages]=useState([
  {sender :"bot",text:"Hi! How are you feeling today?"}
]);
const [input,setInput]=useState("");
const genAI=new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

useEffect(()=>{

const savedLastPeriod=localStorage.getItem("lastPeriod")

const savedCycleLength=localStorage.getItem("cycleLength")

if(savedLastPeriod) setLastPeriod(savedLastPeriod)
  if(savedCycleLength) setCycleLength(Number(savedCycleLength));
},[])


useEffect(()=>{
localStorage.setItem("lastPeriod",lastPeriod);
localStorage.setItem("cycleLength",cycleLength)


},[lastPeriod,cycleLength]);

const getNextPeriodDate=()=>{

  if(!lastPeriod)return "not set";
  const date=new Date(lastPeriod);
  date.setDate(date.getDate()+Number(cycleLength));
  return date.toDateString();
};


const sendMessage=async()=>{
if(!input.trim())return;

const newMessages=[...messages,{sender:"user",text: input}];
setMessages(newMessages);
setInput("");

try{

const model=genAI.getGenerativeModel({model:"gemini-pro"})
const result=await model.generateContent(input);
const reply=result.response.text();

setMessages([...newMessages,{ sender: "bot", text: reply }])


}catch(error){

  console.error(error);
  setMessages([
...newMessages,
{sender:"bot",text:"Sorry, I couldn't connect to Gemini."},

  ]);
}

};

return(
  <div className="min-h-screen bg-pink-50 flex flex-col items-center p-4">
<div className="bg-white shadow-lg rounded-xl p-6 w-full max-w-md mb-6">

<h1 className="text-2xl font-bold text-pink-600 mb-4">Period Tracker</h1>
<label className="block mb-2 font-semibold">Last Period Date:</label>
<input
type="date"
value={lastPeriod}
onChange={(e)=>setLastPeriod(e.target.value)}
className="border p-2 rounded w-full mb-4"/>


<label className="block mb-2 font-semibold">Cycle Length (days):</label>
<input
type="number"
min="15"
max="60"
value={cycleLength}
onChange={(e)=>setCycleLength(e.target.value)}
className="border p-2 rounded w-full mb-4"/>


<div className="p-3 bg-pink-100 rounded-b-lg text-pink-800 font-semibold">
Next Period Predicted:{getNextPeriodDate()}


</div>


</div>



{/* chatbox */}

<div className="bg-white shadow-lg rounded-lg p-4 w-full max-w-md h-96  flex flex-col">

<div className="flex-1 overflow-y-auto mb-4">
{messages.map((msg,i)=>(
  <div
key={i}
className={`mb-2 p-2 rounded-lg max-w-xs ${
  messages.sender==="user"
  ?"bg-pink-200 self-end text-right ml-auto"
                  : "bg-gray-200 self-start"
}`}
>
{messages.text}


</div>
))}

</div>
<div className="flex">

<input
value={input}
onChange={(e)=>setInput(e.target.value)}
className="flex-1 border rounded-l p-2"
            placeholder="Type a message..."
/>
<button
onClick={sendMessage}
className="bg-pink-500 text-white px-4 rounded-r"
>
  Send
</button>


</div>
</div>
  </div>
);

};
