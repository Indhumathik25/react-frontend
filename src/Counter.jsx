import { useState } from "react"
function Counter() {
const [count, setcount] = useState(0)    
//function which increment the count
let handlecount=()=>{
 setcount(count+1)
}

  return (
   <>
   <button onClick={handlecount}>Count {count}</button>
   </>
  )
}

export default Counter